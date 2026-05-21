import { useEffect, useRef } from 'react'

const FOCUSABLE =
  'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'

export function useFocusTrap<T extends HTMLElement = HTMLDivElement>(onEscape?: () => void) {
  const ref = useRef<T>(null)
  const onEscapeRef = useRef(onEscape)
  onEscapeRef.current = onEscape

  const previousFocus = useRef<HTMLElement | null>(
    typeof document !== 'undefined' ? (document.activeElement as HTMLElement) : null
  )

  useEffect(() => {
    const container = ref.current
    if (!container) return

    const getFocusable = () => Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE))

    if (!container.contains(document.activeElement)) {
      getFocusable()[0]?.focus()
    }

    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') { onEscapeRef.current?.(); return }
      if (e.key !== 'Tab') return

      const elements = getFocusable()
      if (!elements.length) return
      const first = elements[0]
      const last = elements[elements.length - 1]

      if (e.shiftKey) {
        if (document.activeElement === first) { e.preventDefault(); last.focus() }
      } else {
        if (document.activeElement === last) { e.preventDefault(); first.focus() }
      }
    }

    document.addEventListener('keydown', handleKey)

    return () => {
      document.removeEventListener('keydown', handleKey)
      previousFocus.current?.focus()
    }
  }, [])

  return ref
}
