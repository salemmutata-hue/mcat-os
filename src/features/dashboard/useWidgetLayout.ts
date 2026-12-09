import { useCallback, useState } from 'react'

const KEY = 'mcat-os:dashboard-layout:v1'

export interface WidgetLayout {
  order: string[]
  hidden: string[]
}

/**
 * Reconciles a saved layout with the current widget list: removed widgets drop
 * out, and a new widget goes in front of the first saved widget that comes
 * after it in the default order (so a new top widget appears at the top).
 */
export function reconcileLayout(saved: WidgetLayout | null, ids: string[]): WidgetLayout {
  if (!saved) return { order: ids, hidden: [] }
  const order = saved.order.filter((id) => ids.includes(id))
  ids.forEach((id, i) => {
    if (order.includes(id)) return
    const after = ids.slice(i + 1).map((n) => order.indexOf(n)).filter((at) => at >= 0)
    if (after.length) order.splice(Math.min(...after), 0, id)
    else order.push(id)
  })
  return { order, hidden: saved.hidden.filter((id) => ids.includes(id)) }
}

/** Dashboard widget order and visibility, saved in this browser. */
export function useWidgetLayout(ids: string[]) {
  const [layout, setLayout] = useState<WidgetLayout>(() => {
    try {
      const raw = localStorage.getItem(KEY)
      return reconcileLayout(raw ? (JSON.parse(raw) as WidgetLayout) : null, ids)
    } catch {
      return reconcileLayout(null, ids)
    }
  })

  const persist = useCallback((next: WidgetLayout) => {
    localStorage.setItem(KEY, JSON.stringify(next))
    setLayout(next)
  }, [])

  return {
    layout,
    toggle(id: string) {
      const hidden = layout.hidden.includes(id) ? layout.hidden.filter((h) => h !== id) : [...layout.hidden, id]
      persist({ ...layout, hidden })
    },
    move(id: string, delta: -1 | 1) {
      const order = [...layout.order]
      const i = order.indexOf(id)
      const j = i + delta
      if (i < 0 || j < 0 || j >= order.length) return
      ;[order[i], order[j]] = [order[j], order[i]]
      persist({ ...layout, order })
    },
    reset() {
      persist({ order: ids, hidden: [] })
    },
  }
}
