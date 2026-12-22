import { createContext, useContext, type CSSProperties, type ReactNode } from 'react'
import { clsx } from 'clsx'
import { sameSelection, type Selection } from '@/features/visual-builder/types/config'

export interface PreviewCtx {
  interactive: boolean
  selection: Selection
  select: (s: Selection) => void
  editText: (sel: Selection, value: string) => void
}
export const PreviewContext = createContext<PreviewCtx>({ interactive: false, selection: null, select: () => {}, editText: () => {} })
export const usePreview = () => useContext(PreviewContext)

export function Selectable({ sel, label, children, className, style }: { sel: Selection; label: string; children: ReactNode; className?: string; style?: CSSProperties }) {
  const ctx = usePreview()
  const active = ctx.interactive && sameSelection(ctx.selection, sel)
  return (
    <div
      className={clsx('relative', className, ctx.interactive && 'cursor-pointer -outline-offset-2', active ? 'outline outline-2 outline-[#EBA833]' : ctx.interactive && 'hover:outline hover:outline-1 hover:outline-[#EBA83399]')}
      style={style}
      onClick={(e) => { if (!ctx.interactive) return; e.stopPropagation(); ctx.select(sel) }}
    >
      {active && <span className="absolute left-0 top-0 z-20 rounded-br-md bg-[#EBA833] px-2 py-0.5 text-xs font-medium leading-4 text-[#1c1303]">{label}</span>}
      {children}
    </div>
  )
}

/** Click a selected element's text again to edit it inline; commits on blur. */
export function EditableText({ sel, value, className, style }: { sel: Selection; value: string; className?: string; style?: CSSProperties }) {
  const ctx = usePreview()
  const editable = ctx.interactive && sameSelection(ctx.selection, sel)
  return (
    <span
      className={clsx(className, editable && 'cursor-text outline-none')}
      style={style}
      contentEditable={editable}
      suppressContentEditableWarning
      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); e.currentTarget.blur() } }}
      onBlur={(e) => { const t = e.currentTarget.textContent ?? ''; if (editable && t !== value) ctx.editText(sel, t) }}
    >{value}</span>
  )
}
