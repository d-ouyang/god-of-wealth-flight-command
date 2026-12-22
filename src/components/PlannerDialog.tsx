import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import './planner.css'

type DialogProps = {
  id: string
  kicker: string
  title: string
  closeLabel: string
  icon: ReactNode
  onClose: () => void
  drawer?: boolean
  children: ReactNode
}

export function PlannerDialog({
  id,
  kicker,
  title,
  closeLabel,
  icon,
  onClose,
  drawer,
  children,
}: DialogProps) {
  const frame = useRef<HTMLDivElement>(null)
  const close = useRef(onClose)
  close.current = onClose

  useLayoutEffect(() => {
    const dialog = frame.current!
    const previous = document.activeElement
    const oldOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    dialog.focus({ preventScroll: true })

    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault()
        close.current()
      } else if (event.key === 'Tab') {
        const elements = dialog.querySelectorAll<HTMLElement>(
          'button:enabled, input:enabled, select:enabled, textarea:enabled, a[href]',
        )
        const first = elements[0]
        const last = elements[elements.length - 1]
        if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog)) {
          event.preventDefault()
          last?.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first?.focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = oldOverflow
      if (previous instanceof HTMLElement && previous.isConnected)
        previous.focus({ preventScroll: true })
    }
  }, [])

  return createPortal(
    <div
      className={'np-overlay' + (drawer ? ' np-drawer' : '')}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        ref={frame}
        role="dialog"
        aria-modal="true"
        tabIndex={-1}
        aria-labelledby={id}
        className="np-pane"
      >
        <div className="np-heading">
          <div className="np-emblem" aria-hidden="true">
            {icon}
          </div>
          <div>
            <div className="np-kicker">{kicker}</div>
            <h2 id={id}>{title}</h2>
          </div>
          <button type="button" className="np-close" aria-label={closeLabel} onClick={onClose}>
            <X size={19} />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  )
}
