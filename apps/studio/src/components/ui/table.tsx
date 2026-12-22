import type { HTMLAttributes, TdHTMLAttributes, ThHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

export const Table = ({ className, ...p }: HTMLAttributes<HTMLTableElement>) => <table className={cn('w-full text-sm', className)} {...p} />
export const THead = ({ className, ...p }: HTMLAttributes<HTMLTableSectionElement>) => <thead className={cn('border-b border-border text-left text-xs font-medium text-faint', className)} {...p} />
export const Th = ({ className, ...p }: ThHTMLAttributes<HTMLTableCellElement>) => <th className={cn('px-3 pb-3 font-medium', className)} {...p} />
export const Tr = ({ className, ...p }: HTMLAttributes<HTMLTableRowElement>) => <tr className={cn('transition-colors [&>*]:transition-colors hover:bg-[#16161A] dark:hover:bg-[#16161A]', className)} {...p} />
export const Td = ({ className, ...p }: TdHTMLAttributes<HTMLTableCellElement>) => <td className={cn('px-3 py-3.5 align-middle', className)} {...p} />
