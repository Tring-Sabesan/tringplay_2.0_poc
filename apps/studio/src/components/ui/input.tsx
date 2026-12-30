import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

export const inputBase =
  'w-full rounded-md bg-surface-2 px-3 text-sm text-fg shadow-[inset_0_0_0_1px_var(--border-strong)] outline-none transition-[box-shadow,background-color] duration-150 placeholder:text-faint hover:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--fg)_22%,transparent)] focus:bg-surface focus:shadow-[var(--focus-ring)] disabled:cursor-not-allowed disabled:bg-bg disabled:text-faint aria-[invalid=true]:bg-danger-tint/40 aria-[invalid=true]:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--danger)_55%,transparent)]'

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(inputBase, 'h-9', className)} {...props} />
}
export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(inputBase, 'min-h-16 resize-y py-1.5 leading-5', className)} {...props} />
}

/** Input with a leading icon, e.g. for search. */
export function SearchInput({ className, icon, ...props }: InputHTMLAttributes<HTMLInputElement> & { icon: ReactNode }) {
  return (
    <div className={cn('relative', className)}>
      <span className="pointer-events-none absolute inset-y-0 left-3 grid place-items-center text-faint [&_svg]:size-3.5">{icon}</span>
      <input className={cn(inputBase, 'h-9 pl-9')} {...props} />
    </div>
  )
}

/** Label + control + hint/error, used by every form in the app. */
export function Field({ label, hint, error, children, className, required }: { label: string; hint?: ReactNode; error?: ReactNode; children: ReactNode; className?: string; required?: boolean }) {
  return (
    <label className={cn('block space-y-2', className)}>
      <span className="flex items-center gap-1 text-[13px] font-medium text-fg">{label}{required && <span className="text-danger">*</span>}</span>
      {children}
      {error ? <span className="block text-xs text-danger-fg">{error}</span> : hint ? <span className="block text-xs text-muted">{hint}</span> : null}
    </label>
  )
}
