/**
 * In-memory promise cache.
 *
 * Caching the promise (rather than the resolved value) also deduplicates
 * concurrent requests: a second call for the same key while the first is
 * still in flight receives the same pending promise instead of firing a
 * second network request.
 *
 * Rejected promises are evicted so a failed request can be retried.
 */
const cache = new Map<string, Promise<unknown>>()

export function dedupe<T>(key: string, fn: () => Promise<T>): Promise<T> {
  const hit = cache.get(key)
  if (hit) return hit as Promise<T>

  const promise = fn().catch((err) => {
    cache.delete(key)
    throw err
  })
  cache.set(key, promise)
  return promise
}

/** Test helper: reset the cache between test cases. */
export function clearCache(): void {
  cache.clear()
}
