'use client'

import { useLocale } from 'next-intl'
import type { ComponentProps } from 'react'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/cn'
import { getPathname } from '@/i18n/navigation'

type DownloadLinkProps = Omit<ComponentProps<'a'>, 'href' | 'download'> & { href: string; variant?: 'outline' | 'link-ink' }

/**
 * A link to a file. The browser follows it by itself: the answer says that it is a file, so the page stays where it is, and
 * whoever is no longer signed in lands on the sign-in. With `download` that page would be saved instead of shown.
 */
export function DownloadLink({ href, variant = 'outline', className, ...props }: DownloadLinkProps) {
  return <a data-variant={variant} className={cn(buttonVariants({ variant }), className)} href={getPathname({ href, locale: useLocale() })} {...props} />
}
