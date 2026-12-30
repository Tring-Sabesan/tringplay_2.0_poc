import type { HTMLAttributes, TdHTMLAttributes, ThHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

export const Table = ({ className, ...p }: HTMLAttributes<HTMLTableElement>) => <table className={cn('w-full text-sm', className)} {...p} />
export const THead = ({ className, ...p }: HTMLAttributes<HTMLTableSectionElement>) => <thead className={cn('text-left text-xs font-medium text-muted [&_th]:bg-surface-2 [&_th]:pt-1.5 [&_th]:pb-[7px] [&_th]:shadow-[inset_0_1px_0_var(--border),inset_0_-1px_0_var(--border)] [&_th:first-child]:rounded-l-lg [&_th:last-child]:rounded-r-lg', className)} {...p} />
export const Th = ({ className, ...p }: ThHTMLAttributes<HTMLTableCellElement>) => <th className={cn('px-3 pb-3 font-medium', className)} {...p} />
export const Tr = ({ className, ...p }: HTMLAttributes<HTMLTableRowElement>) => <tr className={cn('transition-colors [&>*]:transition-colors hover:bg-subtle', className)} {...p} />
export const Td = ({ className, ...p }: TdHTMLAttributes<HTMLTableCellElement>) => <td className={cn('px-3 py-3.5 align-middle', className)} {...p} />
