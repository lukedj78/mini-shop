import Image from 'next/image'
import { cn } from '@/lib/cn'

/** A product on its small dark plate. Decorative: the name is always written beside it. */
export function Thumbnail({ productId, className }: { productId: string; className?: string }) {
  return (
    <span data-surface="plate" className={cn('grid size-22 flex-none place-items-center', className)}>
      <Image src={`/art/${productId}-small.svg`} alt="" width={400} height={400} unoptimized className="size-3/5 object-contain" />
    </span>
  )
}
