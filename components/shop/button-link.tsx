'use client'

import type { ComponentProps } from 'react'
import { buttonClass } from '@/components/ui/button'
import { Link } from '@/i18n/navigation'

type ButtonLinkProps = ComponentProps<typeof Link> & { variant?: 'outline' | 'link-ink'; className?: string }

/** A link that looks like a button: it changes page, so it stays a link for keyboards and screen readers. */
export function ButtonLink({ variant = 'outline', className, ...props }: ButtonLinkProps) {
  return <Link data-variant={variant} className={buttonClass({ variant, className })} {...props} />
}
