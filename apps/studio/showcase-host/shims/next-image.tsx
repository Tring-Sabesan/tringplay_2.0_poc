import type { CSSProperties, ImgHTMLAttributes } from 'react'

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> & {
  src: string
  fill?: boolean
  priority?: boolean
  quality?: number
  placeholder?: string
  blurDataURL?: string
  unoptimized?: boolean
}

/** The web app's `public/` lives under /tringplay here (a symlink in public/ to apps/web/public). */
const asset = (src: string) => (src.startsWith('/') && !src.startsWith('//') ? `/tringplay${src}` : src)

/** `next/image` for the previews: a plain `<img>`; `fill` stretches it over the nearest positioned parent. */
export default function Image({ src, fill, priority, quality: _q, placeholder: _ph, blurDataURL: _b, unoptimized: _u, sizes: _s, style, alt, ...rest }: Props) {
  const fillStyle: CSSProperties = fill ? { position: 'absolute', inset: 0, width: '100%', height: '100%' } : {}
  return <img src={asset(src)} alt={alt ?? ''} loading={priority ? 'eager' : 'lazy'} decoding="async" style={{ ...fillStyle, ...style }} {...rest} />
}
