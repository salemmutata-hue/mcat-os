import { useCallback, useState } from 'react'

const KEY = 'mcat-os:dashboard-layout:v1'

export interface WidgetLayout {
  order: string[]
  hidden: string[]
}

/** Reconciles a saved layout with the current widget list (new widgets appear at the end, removed ones drop out). */
export function reconcileLayout(saved: WidgetLayout | null, ids: string[]): WidgetLayout {
  if (!saved) return { order: ids, hidden: [] }
  const known = saved.order.filter((id) => ids.includes(id))
  const added = ids.filter((id) => !known.includes(id))
  return { order: [...known, ...added], hidden: saved.hidden.filter((id) => ids.includes(id)) }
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
