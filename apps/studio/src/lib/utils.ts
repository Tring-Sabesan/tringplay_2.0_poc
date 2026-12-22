import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs))

export const fmtDate = (d?: string | null) => (d ? new Date(d).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : '—')
export const fmtDateTime = (d?: string | null) => (d ? new Date(d).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : '—')

export function timeAgo(d: string): string {
  const s = Math.max(1, Math.round((Date.now() - new Date(d).getTime()) / 1000))
  const steps: [number, string][] = [[60, 's'], [3600, 'm'], [86400, 'h'], [604800, 'd'], [2629800, 'w'], [31557600, 'mo']]
  let prev = 1
  for (const [limit, unit] of steps) {
    if (s < limit) return `${Math.floor(s / prev)}${unit} ago`
    prev = limit
  }
  return fmtDate(d)
}
