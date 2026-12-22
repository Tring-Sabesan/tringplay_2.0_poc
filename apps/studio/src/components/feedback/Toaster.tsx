import { CheckCircle2, Info, X, XCircle } from 'lucide-react'
import { useToastStore } from '@/stores/toastStore'
import { cn } from '@/lib/utils'

const ICON = { success: CheckCircle2, error: XCircle, info: Info } as const
const TONE = { success: 'text-success', error: 'text-danger', info: 'text-info' } as const

export function Toaster() {
  const toasts = useToastStore((s) => s.toasts)
  const dismiss = useToastStore((s) => s.dismiss)
  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-[360px] max-w-[calc(100vw-2rem)] flex-col gap-2" role="status" aria-live="polite">
      {toasts.map((t) => { const I = ICON[t.tone]; return (
        <div key={t.id} className="pointer-events-auto flex animate-toast-in items-start gap-2.5 rounded-[10px] bg-surface-3 px-3.5 py-3 text-[13px] shadow-[0_16px_48px_rgb(0_0_0/.5)]">
          <I className={cn('mt-0.5 size-4 shrink-0', TONE[t.tone])} /><span className="flex-1">{t.message}</span>
          <button aria-label="Dismiss" onClick={() => dismiss(t.id)} className="-mr-1 rounded p-0.5 text-faint transition-colors hover:text-fg"><X className="size-3.5" /></button>
        </div>) })}
    </div>
  )
}
