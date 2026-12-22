/** `next/navigation` for the previews. The preview URL is /preview.html?kind=..&variant=.., but the header compares
 *  its nav against the web app's path, so report that path. */
export function usePathname(): string {
  const q = new URLSearchParams(window.location.search)
  return `/design-showcase/preview/${q.get('kind') ?? ''}/${q.get('variant') ?? ''}`
}

const noop = () => undefined
export function useRouter() {
  return { push: noop, replace: noop, back: noop, forward: noop, refresh: noop, prefetch: noop }
}

export function notFound(): never {
  throw new Error('Not found')
}
export function redirect(): never {
  throw new Error('Redirect is not available in the previews')
}
