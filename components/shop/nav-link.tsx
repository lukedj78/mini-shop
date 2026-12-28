import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'
import { Link } from '@/i18n/navigation'

export function NavLink({ className, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn('caption-label inline-flex min-h-11 items-center text-foreground whitespace-nowrap no-underline hover:underline', className)}
      {...props}
    />
  )
}
