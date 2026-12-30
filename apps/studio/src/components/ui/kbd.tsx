import type { ReactNode } from 'react'
export const Kbd = ({ children }: { children: ReactNode }) => <kbd className="rounded bg-surface-3 shadow-[inset_0_0_0_1px_var(--border)] px-1.5 font-mono text-[11px] font-normal leading-4 text-muted">{children}</kbd>
