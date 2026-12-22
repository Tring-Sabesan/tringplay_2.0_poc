import type { CardVariant } from '@/features/visual-builder/types/config'

export const SAMPLE = [
  ['Midnight Harbor', '2024 · 1h 48m · Thriller'], ['The Last Signal', '2023 · 2h 05m · Sci-Fi'], ['Neon Districts', '2024 · S2 · Drama'], ['Wild Atlas', '2022 · 52m · Documentary'],
  ['Echoes of Tomorrow', '2024 · 1h 32m · Mystery'], ['Paper Kingdoms', '2021 · S4 · Fantasy'], ['Iron Coast', '2023 · 1h 58m · Action'], ['Summer Static', '2024 · 1h 21m · Comedy'],
] as const
import { art } from './art'
export const gradient = (i: number) => art(i)

export const CARD_DIMS: Record<CardVariant, { w: number; ar: string; r?: number }> = {
  landscape: { w: 200, ar: '16/9' }, portrait: { w: 130, ar: '2/3' }, square: { w: 150, ar: '1/1' }, rounded: { w: 200, ar: '16/9', r: 24 },
  featured: { w: 300, ar: '16/9' }, live: { w: 200, ar: '16/9' }, continue: { w: 200, ar: '16/9' }, compact: { w: 120, ar: '16/9' },
}
export const DETAIL = {
  title: 'Midnight Harbor', genre: 'Thriller · Drama', year: '2024', duration: '1h 48m', rating: 'PG-13',
  cast: 'Starring Elena Marsh, Tomas Reyes, Aiko Tanaka · Directed by Lena Okafor',
  description: 'A harbor inspector uncovers a smuggling ring hidden inside the city’s oldest shipping line, and has one night to expose it before the tide turns.',
}
