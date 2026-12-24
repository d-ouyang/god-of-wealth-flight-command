import { cleanup, render, screen } from '@testing-library/react'
import { afterEach } from 'vitest'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { LocaleProvider } from '../i18n/LocaleContext'
import { CommandHeader } from './CommandHeader'

function renderHeader(locale: 'zh' | 'en', setLocale = vi.fn()) {
  return render(
    <LocaleProvider locale={locale} setLocale={setLocale}>
      <CommandHeader
        compact={false}
        mode={0}
        view={() => undefined}
        speed={3}
        setSpeed={() => undefined}
        sound={false}
        toggle={() => undefined}
        schedule={() => undefined}
        openExport={() => undefined}
      />
    </LocaleProvider>,
  )
}

describe('CommandHeader language switch', () => {
  afterEach(() => cleanup())
  it('shows Chinese brand and language buttons', () => {
    renderHeader('zh')
    expect(screen.getByLabelText('财神除夕指挥中心')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '中文' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'EN' })).toBeInTheDocument()
    expect(screen.getByText('定制城市')).toBeInTheDocument()
    const brand = screen.getByLabelText('财神除夕指挥中心').querySelector('img')
    expect(brand?.getAttribute('src') ?? '').toMatch(/caishen|gold-ingot|ingot/)
    expect(brand?.getAttribute('src') ?? '').not.toMatch(/northstar/)
  })

  it('shows English brand copy', () => {
    renderHeader('en')
    expect(screen.getByLabelText("God of Wealth New Year's Eve Command")).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Schedule City' })).toBeInTheDocument()
  })

  it('shows 1x / 2x / 3x speeds and marks the active tier', () => {
    renderHeader('zh')
    for (const label of ['1x', '2x', '3x']) {
      expect(screen.getByRole('button', { name: label })).toBeInTheDocument()
    }
    expect(screen.getByRole('button', { name: '1x' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: '2x' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('switches locale when EN is clicked', async () => {
    const setLocale = vi.fn()
    renderHeader('zh', setLocale)
    await userEvent.click(screen.getByRole('button', { name: 'EN' }))
    expect(setLocale).toHaveBeenCalledWith('en')
  })
})
