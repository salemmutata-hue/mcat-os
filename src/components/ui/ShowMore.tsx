import { useState } from 'react'
import { Button } from './Button'

/** The first `step` items of a long list, and a button for the next ones. Filters change the list; the length you opened stays. */
export function useShowMore<T>(items: T[], step = 50) {
  const [limit, setLimit] = useState(step)
  const left = items.length - limit
  return {
    shown: left > 0 ? items.slice(0, limit) : items,
    more: left > 0 ? <Button variant="secondary" size="sm" className="mt-3" onClick={() => setLimit((l) => l + step)}>Show {Math.min(step, left)} more ({left} left)</Button> : null,
  }
}
