import { useMemo, type CSSProperties } from 'react'
import type { ClientConfig, PageKey, Selection } from '@/features/visual-builder/types/config'
import { PreviewContext, type PreviewCtx } from './context'
import { HomePreview } from './HomePreview'
import { DetailsPreview } from './DetailsPreview'
import { PlayerPreview } from './PlayerPreview'

const SHADOWS = { none: 'none', soft: '0 2px 8px rgba(0,0,0,.25)', medium: '0 6px 18px rgba(0,0,0,.35)', strong: '0 12px 32px rgba(0,0,0,.5)' } as const
function themeVars(t: ClientConfig['theme'], width: number): CSSProperties {
  const vars: Record<string, string> = {
    '--heading-font': `${t.headingFont}, sans-serif`,
    '--card-shadow': SHADOWS[t.shadow],
    '--card-overlay': t.cardGradient ? 'linear-gradient(to top, rgba(0,0,0,.65), transparent 60%)' : 'none',
    '--btn-bg': t.buttonGradient ? `linear-gradient(135deg, ${t.buttonBg}, ${t.secondary})` : t.buttonBg,
    '--btn-fg': t.buttonText, '--border': t.border, '--muted': t.textMuted, '--radius': `${t.radius}px`, '--gap': `${t.spacing}px`,
  }
  return { ...vars, width, maxWidth: '100%', background: t.background, color: t.text, fontFamily: `${t.bodyFont}, sans-serif`, fontSize: t.fontSize, fontWeight: t.fontWeight, lineHeight: t.lineHeight, letterSpacing: `${t.letterSpacing}em` }
}

interface Props { config: ClientConfig; page: PageKey; width: number; interactive?: boolean; selection?: Selection; onSelect?: (s: Selection) => void; onEditText?: (s: Selection, v: string) => void }

export function PreviewApp({ config, page, width, interactive = false, selection = null, onSelect, onEditText }: Props) {
  const ctx = useMemo<PreviewCtx>(() => ({ interactive, selection, select: onSelect ?? (() => {}), editText: onEditText ?? (() => {}) }), [interactive, selection, onSelect, onEditText])
  const t = config.theme
  return (
    <PreviewContext.Provider value={ctx}>
      <div className="mx-auto overflow-clip rounded-lg shadow-2xl ring-1 ring-black/20 transition-[width] duration-300" style={themeVars(t, width)}
        onClick={() => interactive && onSelect?.(null)}>
        {page === 'home' && <HomePreview config={config} />}
        {page === 'details' && <DetailsPreview config={config} />}
        {page === 'player' && <PlayerPreview config={config} />}
      </div>
    </PreviewContext.Provider>
  )
}
