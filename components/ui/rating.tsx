'use client'

import {
  Rating as RatingPrimitive,
  RatingItem as RatingItemPrimitive,
} from '@ui-sdk/react/rating'
import { createContext, use, type ComponentProps, type ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { useSettled } from '@/components/ui/use-settled'

type WithClassName<P> = Omit<P, 'className'> & { className?: string }

const RatingContext = createContext({ readOnly: false })

type RatingSize = 'xs' | 'sm' | 'md' | 'lg'
type RatingVariant = 'default' | 'accent' | 'danger' | 'muted' | 'outline'

type RatingProps = WithClassName<ComponentProps<typeof RatingPrimitive>> & {
  size?: RatingSize
  variant?: RatingVariant
  /** The shape drawn for each star, an SVG on a 24 by 24 box. A star by default. */
  icon?: ReactNode
}

const sizeClass: Record<RatingSize, string> = {
  xs: '[--rating-size:16px] [--rating-gap:2px]',
  sm: '[--rating-size:20px] [--rating-gap:2px]',
  md: '',
  lg: '[--rating-size:28px] [--rating-gap:6px]',
}

// Outline: the score is drawn, not filled; empty stars fade back.
const variantClass: Record<RatingVariant, string> = {
  default: '',
  accent: '[--rating-color:var(--brand)]',
  danger: '[--rating-color:var(--destructive)]',
  muted: '[--rating-color:var(--muted-foreground)]',
  outline: '[--rating-empty-fill:transparent] [--rating-empty-stroke:var(--border-muted)] [&_.c-rating-icon_svg]:[stroke-width:2] [&_.c-rating-icon_svg]:[--icon-stroke:2] [&_.c-rating-icon[data-layer=fill]_svg]:fill-transparent',
}

function RatingStar(props: ComponentProps<'svg'>) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path d="M12 2.95 14.47 9.55 21.51 9.86 15.99 14.25 17.88 21.04 12 17.15 6.12 21.04 8.01 14.25 2.49 9.86 9.53 9.55Z" />
    </svg>
  )
}

function Rating({
  size = 'md',
  variant = 'default',
  icon,
  className,
  children,
  ...props
}: RatingProps) {
  const settled = useSettled()
  return (
    <RatingContext value={{ readOnly: props.readOnly === true }}>
      <RatingPrimitive
        data-size={size}
        data-variant={variant}
        data-settled={settled ? '' : undefined}
        className={cn(
          'c-rating',
          '[--rating-size:24px] [--rating-gap:4px] [--rating-color:var(--foreground)] [--rating-empty-fill:var(--track)] [--rating-empty-stroke:var(--border)]',
          'inline-flex items-center gap-(--rating-gap) text-(--rating-color) data-disabled:opacity-40',
          sizeClass[size],
          variantClass[variant],
          className,
        )}
        {...props}
      >
        {children ?? <RatingItem>{icon}</RatingItem>}
      </RatingPrimitive>
    </RatingContext>
  )
}

type RatingItemProps = WithClassName<ComponentProps<typeof RatingItemPrimitive>>

// The icon is drawn twice: the empty shape, and the filled one clipped to --rating-fill, so half
// stars and averages share one outline. A function child draws the item itself.
// A read-only rating is one image: its stars go inert, so the radios ui-sdk keeps inside it
// can't be focused or clicked (axe's nested-interactive) and nothing in it looks usable.
function RatingItem({ className, children, ...props }: RatingItemProps) {
  const { readOnly } = use(RatingContext)
  const shape = typeof children === 'function' ? null : (children ?? <RatingStar />)
  return (
    <RatingItemPrimitive
      className={cn(
        'relative inline-grid flex-none place-items-center size-(--rating-size)',
        // The radios ui-sdk lays over each star pick its score; the ring goes round the whole star.
        '[&>[data-slot=rating-radio]]:z-1 [&>[data-slot=rating-radio]]:cursor-pointer [&>[data-slot=rating-radio]]:outline-none',
        'has-[>[data-slot=rating-radio]:focus-visible]:rounded-full has-[>[data-slot=rating-radio]:focus-visible]:outline-2 has-[>[data-slot=rating-radio]:focus-visible]:outline-offset-2 has-[>[data-slot=rating-radio]:focus-visible]:outline-(--ring)',
        '[&:is([data-readonly],[data-disabled])>[data-slot=rating-radio]]:cursor-default [&>svg]:size-full [&>svg]:[--icon-size:100%]',
        // After Keyframery's: the stars fill one after another (300ms on the out curve, 45ms apart) and empty
        // together; the star picked pops back from 0.55 (520ms on the bounce curve).
        'data-filled:[--kit-row-delay:calc((min(sibling-index(),10)-1)*45ms*var(--motion-speed))] data-partial:[--kit-row-delay:calc((min(sibling-index(),10)-1)*45ms*var(--motion-speed))]',
        // Until the rating has settled the pop lasts 0s, so the score it starts with doesn't pop.
        'not-data-readonly:data-checked:[--kit-scale-from:0.55] not-data-readonly:data-checked:animate-[kit-scale-in_0s] [[data-settled]_&]:not-data-readonly:data-checked:animate-[kit-scale-in_calc(520ms*var(--motion-speed))_var(--ease-bounce)_both] motion-reduce:animate-none!',
        className,
      )}
      inert={readOnly || undefined}
      {...props}
    >
      {typeof children === 'function'
        ? children
        : (
            <>
              <span className={iconClass} data-layer="empty">
                {shape}
              </span>
              <span className={iconClass} data-layer="fill">
                {shape}
              </span>
            </>
          )}
    </RatingItemPrimitive>
  )
}

const iconClass = [
  'c-rating-icon grid [grid-area:1/1] size-full pointer-events-none',
  '[&_svg]:size-full [&_svg]:[--icon-size:100%] [&_svg]:overflow-visible [&_svg]:[stroke-width:1.5] [&_svg]:[--icon-stroke:1.5] [&_svg]:[stroke-linejoin:round] [&_svg]:[stroke-linecap:round]',
  'data-[layer=empty]:[&_svg]:fill-(--rating-empty-fill) data-[layer=empty]:[&_svg]:stroke-(--rating-empty-stroke)',
  'data-[layer=fill]:[&_svg]:fill-current data-[layer=fill]:[&_svg]:stroke-current',
  'data-[layer=fill]:[clip-path:inset(0_calc((1-var(--rating-fill,0))*100%)_0_0)] [[dir=rtl]_&]:data-[layer=fill]:[clip-path:inset(0_0_0_calc((1-var(--rating-fill,0))*100%))]',
  // While a pointer previews a score, the fill lightens so the preview reads apart from the score.
  'in-[.c-rating:has([data-highlighted])]:data-[layer=fill]:opacity-65',
  'data-[layer=fill]:[transition:clip-path_calc(300ms*var(--motion-speed))_var(--ease-out)_var(--kit-row-delay,0s)] motion-reduce:transition-none!',
].join(' ')

export { Rating, RatingItem, RatingStar }
export type { RatingItemProps, RatingProps, RatingSize, RatingVariant }
