import type { ReactNode } from 'react'
import { Dialog, type SIZES } from '@/components/ui/dialog'

/** Back-compat wrapper: callers mount it while open and unmount on close. */
export function Modal({ title, onClose, children, size = 'md', description, footer }: { title: string; onClose: () => void; children: ReactNode; size?: keyof typeof SIZES; description?: string; footer?: ReactNode }) {
  return <Dialog title={title} size={size} description={description} footer={footer} onOpenChange={(o) => !o && onClose()}>{children}</Dialog>
}
