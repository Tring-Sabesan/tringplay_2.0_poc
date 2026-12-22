import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

/** The one loading state of Studio: a spinner centred in whatever space is waiting. */
export const Spinner = ({ className }: { className?: string }) => (
  <div role="status" aria-label="Loading" className={cn('grid h-full min-h-40 w-full place-items-center', className)}>
    <Loader2 className="size-6 animate-spin text-brand" />
  </div>
)
