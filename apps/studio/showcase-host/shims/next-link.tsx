import type { AnchorHTMLAttributes, ReactNode } from 'react'

type Props = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
  href: string | { pathname?: string }
  children?: ReactNode
  prefetch?: boolean
  scroll?: boolean
  replace?: boolean
  transitionTypes?: string[]
}

/** `next/link` for the previews: a plain anchor (the preview page swallows link clicks anyway). */
export default function Link({ href, prefetch: _p, scroll: _s, replace: _r, transitionTypes: _t, ...rest }: Props) {
  return <a href={typeof href === 'string' ? href : (href.pathname ?? '#')} {...rest} />
}
