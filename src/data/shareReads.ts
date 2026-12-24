import type { Repository } from './repository'

/**
 * Several cards on one page ask for the same data at the same moment (Home
 * asked for your profile ten times). While a read is on its way, the others
 * wait for it instead of downloading the same thing again. Nothing is kept
 * after it arrives, and any change in between starts fresh reads, so nobody
 * sees old data.
 */
export function shareReads<R extends Repository>(repo: R): R {
  const onTheWay = new Map<string, Promise<unknown>>()
  // Everyone gets a list of their own, because some pages sort theirs in place.
  const own = (x: unknown) => (Array.isArray(x) ? [...x] : x)
  return new Proxy(repo, {
    get(target, name) {
      const value = Reflect.get(target, name, target) as unknown
      if (typeof value !== 'function') return value
      if (typeof name !== 'string' || !/^(list|get)[A-Z]/.test(name)) {
        return (...args: unknown[]) => {
          onTheWay.clear()
          const out: unknown = value.apply(target, args)
          if (out instanceof Promise) out.then(() => onTheWay.clear(), () => onTheWay.clear())
          return out
        }
      }
      return (...args: unknown[]) => {
        const key = `${name}:${JSON.stringify(args)}`
        let read = onTheWay.get(key)
        if (!read) {
          const started = value.apply(target, args) as Promise<unknown>
          read = started
          onTheWay.set(key, started)
          const done = () => { if (onTheWay.get(key) === started) onTheWay.delete(key) }
          started.then(done, done)
        }
        return read.then(own)
      }
    },
  })
}
