import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { LocaleProvider } from '../i18n/LocaleContext'
import { CommandHeader } from './CommandHeader'

type Spies = {
  view: ReturnType<typeof vi.fn>
  setSpeed: ReturnType<typeof vi.fn>
  toggle: ReturnType<typeof vi.fn>
  openExport: ReturnType<typeof vi.fn>
  schedule: ReturnType<typeof vi.fn>
}

function header(speed = 3, children?: React.ReactNode) {
  const spies: Spies = {
    view: vi.fn(),
    setSpeed: vi.fn(),
    toggle: vi.fn(),
    openExport: vi.fn(),
    schedule: vi.fn(),
  }
  const view = render(
    <LocaleProvider locale="zh" setLocale={() => undefined}>
      <CommandHeader
        compact={false}
        mode={0}
        view={spies.view}
        speed={speed}
        setSpeed={spies.setSpeed}
        sound={false}
        toggle={spies.toggle}
        schedule={spies.schedule}
        openExport={spies.openExport}
      />
      {children}
    </LocaleProvider>,
  )
  return { ...view, spies }
}

function press(
  key: string,
  target: Element | Document | Window = window,
  init: KeyboardEventInit = {},
) {
  fireEvent.keyDown(target, { key, ...init })
}

describe('CommandHeader keyboard shortcuts', () => {
  afterEach(() => cleanup())

  it('maps number keys 1-4 to camera views 0-3', () => {
    const { spies } = header()
    for (let n = 1; n <= 4; n++) press(String(n))
    expect(spies.view.mock.calls).toEqual([[0], [1], [2], [3]])
  })

  it('steps + and - through the 3 / 6 / 9 speed tiers without overshooting', () => {
    const first = header(3)
    press('+')
    expect(first.spies.setSpeed).toHaveBeenCalledWith(6)
    press('-')
    expect(first.spies.setSpeed).not.toHaveBeenCalledWith(0)
    cleanup()

    const mid = header(6)
    press('-')
    press('=')
    expect(mid.spies.setSpeed.mock.calls).toEqual([[3], [9]])
    cleanup()

    const top = header(9)
    press('+')
    press('-')
    expect(top.spies.setSpeed).toHaveBeenCalledTimes(1)
    expect(top.spies.setSpeed).toHaveBeenCalledWith(6)
    cleanup()

    const bottom = header(3)
    press('_')
    expect(bottom.spies.setSpeed).not.toHaveBeenCalled()
  })

  it('maps S to sound toggle and E to export', () => {
    const { spies } = header()
    press('s')
    press('E')
    expect(spies.toggle).toHaveBeenCalledTimes(1)
    expect(spies.openExport).toHaveBeenCalledTimes(1)
    expect(spies.view).not.toHaveBeenCalled()
    expect(spies.setSpeed).not.toHaveBeenCalled()
  })

  it('ignores shortcuts inside text fields and contenteditable', () => {
    const { spies } = header(
      3,
      <>
        <input data-testid="field" />
        <textarea data-testid="area" />
        <select data-testid="select" />
        <div data-testid="editor" contentEditable suppressContentEditableWarning />
      </>,
    )
    for (const id of ['field', 'area', 'select', 'editor']) {
      const target = screen.getByTestId(id)
      press('2', target)
      press('+', target)
      press('s', target)
      press('e', target)
    }
    expect(spies.view).not.toHaveBeenCalled()
    expect(spies.setSpeed).not.toHaveBeenCalled()
    expect(spies.toggle).not.toHaveBeenCalled()
    expect(spies.openExport).not.toHaveBeenCalled()
  })

  it('ignores modified and unrelated keys', () => {
    const { spies } = header()
    press('1', window, { ctrlKey: true })
    press('e', window, { metaKey: true })
    press('s', window, { altKey: true })
    press('9')
    press('ArrowLeft')
    expect(spies.view).not.toHaveBeenCalled()
    expect(spies.setSpeed).not.toHaveBeenCalled()
    expect(spies.toggle).not.toHaveBeenCalled()
    expect(spies.openExport).not.toHaveBeenCalled()
  })

  it('removes the listener on unmount', () => {
    const { spies, unmount } = header()
    press('4')
    expect(spies.view).toHaveBeenCalledWith(3)
    unmount()
    spies.view.mockClear()
    press('1')
    press('e')
    expect(spies.view).not.toHaveBeenCalled()
    expect(spies.openExport).not.toHaveBeenCalled()
  })

  it('keeps bilingual controls and existing buttons', () => {
    header()
    expect(screen.getByRole('button', { name: '中文' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'EN' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '定制城市' })).toBeInTheDocument()
  })
})
