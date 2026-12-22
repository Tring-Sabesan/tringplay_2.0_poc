import { Badge } from '@/components/ui/badge'
import type { Category } from '@/constants/catalog'
import { cn } from '@/lib/utils'

/** A template's category. With `overlay` it is frosted glass, to sit over a thumbnail. */
export function CategoryTag({ category, overlay, className }: { category: Category; overlay?: boolean; className?: string }) {
  return (
    <Badge className={cn('shrink-0', overlay && 'border border-white/20 bg-black/35 text-white backdrop-blur-md backdrop-saturate-150', className)}>
      {category}
    </Badge>
  )
}
