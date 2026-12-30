import * as A from '@radix-ui/react-alert-dialog'
import { create } from 'zustand'
import { Button } from './button'

interface Opts { title: string; description?: string; confirmLabel?: string; destructive?: boolean }
interface State { opts: (Opts & { resolve: (v: boolean) => void }) | null }
const useConfirmStore = create<State>()(() => ({ opts: null }))

/** Promise-based replacement for window.confirm(). */
export const confirmDialog = (opts: Opts) => new Promise<boolean>((resolve) => useConfirmStore.setState({ opts: { ...opts, resolve } }))

export function ConfirmHost() {
  const opts = useConfirmStore((s) => s.opts)
  const close = (v: boolean) => { opts?.resolve(v); useConfirmStore.setState({ opts: null }) }
  return (
    <A.Root open={!!opts} onOpenChange={(o) => !o && close(false)}>
      <A.Portal>
        <A.Overlay className="fixed inset-0 z-[90] bg-black/50 backdrop-blur-[2px] data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <A.Content className="fixed left-1/2 top-1/2 z-[90] w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-surface p-5 shadow-pop outline-none duration-200 data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95">
          <A.Title className="text-sm font-semibold">{opts?.title}</A.Title>
          <A.Description className="mt-1.5 whitespace-pre-line text-[13px] text-muted">{opts?.description}</A.Description>
          <div className="mt-5 flex justify-end gap-2">
            <A.Cancel asChild><Button onClick={() => close(false)}>Cancel</Button></A.Cancel>
            <A.Action asChild><Button variant={opts?.destructive ? 'danger-solid' : 'primary'} onClick={() => close(true)}>{opts?.confirmLabel ?? 'Confirm'}</Button></A.Action>
          </div>
        </A.Content>
      </A.Portal>
    </A.Root>
  )
}
