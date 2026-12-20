import { useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { createPortal } from 'react-dom'

const GAP = 6
const EDGE = 8

/**
 * Floating panel for selects, date pickers and menus. It is portalled to <body>
 * so that modals and scrolling tables never clip it. A transparent layer takes the
 * first outside click, so closing the panel never triggers what lies underneath.
 */
export function Popover({
  anchorRef,
  onClose,
  children,
  align = 'start',
  matchWidth = false,
  className = '',
}: {
  anchorRef: RefObject<HTMLElement | null>
  onClose: () => void
  children: ReactNode
  align?: 'start' | 'end'
  matchWidth?: boolean
  className?: string
}) {
  const panelRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef(onClose)
  const [position, setPosition] = useState<{ top: number; left: number; minWidth?: number } | null>(null)
  const [theme, setTheme] = useState<string>()

  useLayoutEffect(() => {
    closeRef.current = onClose
  })

  useLayoutEffect(() => {
    const anchor = anchorRef.current
    const panel = panelRef.current
    if (!anchor || !panel) return

    const place = () => {
      const a = anchor.getBoundingClientRect()
      const minWidth = matchWidth ? a.width : undefined
      const width = Math.max(panel.offsetWidth, minWidth ?? 0)
      const height = panel.offsetHeight
      const below = window.innerHeight - a.bottom - GAP - EDGE
      const top = height <= below || below >= a.top ? a.bottom + GAP : a.top - GAP - height
      const left = align === 'end' ? a.right - width : a.left
      setPosition({
        top: Math.max(EDGE, Math.min(top, window.innerHeight - height - EDGE)),
        left: Math.max(EDGE, Math.min(left, window.innerWidth - width - EDGE)),
        minWidth,
      })
    }
    setTheme(anchor.closest<HTMLElement>('[data-theme]')?.dataset.theme)
    place()

    const observer = new ResizeObserver(place)
    observer.observe(panel)
    const onScroll = (event: Event) => {
      if (!panel.contains(event.target as Node)) place()
    }
    // Capture phase on document runs before the modal's own Escape handler.
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.stopPropagation()
      closeRef.current()
    }
    window.addEventListener('resize', place)
    window.addEventListener('scroll', onScroll, true)
    document.addEventListener('keydown', onKey, true)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', place)
      window.removeEventListener('scroll', onScroll, true)
      document.removeEventListener('keydown', onKey, true)
    }
  }, [align, anchorRef, matchWidth])

  return createPortal(
    <div data-theme={theme} className="relative z-[60] font-body" onClick={(event) => event.stopPropagation()}>
      <div className="fixed inset-0" onMouseDown={(event) => event.preventDefault()} onClick={() => onClose()} />
      <div
        ref={panelRef}
        style={{ top: position?.top ?? 0, left: position?.left ?? 0, minWidth: position?.minWidth, visibility: position ? 'visible' : 'hidden' }}
        className={`fixed max-w-[calc(100vw-16px)] rounded-md border border-strong bg-surface-1 text-primary shadow-overlay ${className}`}
      >
        {children}
      </div>
    </div>,
    document.body,
  )
}
