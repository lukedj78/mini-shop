'use client'

import {
  OTPInput,
  OTPInputGroup,
  OTPInputSeparator,
  OTPInputSlot,
} from '@ui-sdk/react/otp-input'
import { useCallback, useRef, type ComponentProps, type CSSProperties } from 'react'
import { cn } from '@/lib/cn'
import { Icon } from '@/components/ui/icon'

type WithClassName<P> = Omit<P, 'className'> & { className?: string }

/** shadcn's patterns, for `pattern`: ui-sdk also takes `'digits'`, `'letters'` and `'alphanumeric'`. */
const REGEXP_ONLY_DIGITS = /^\d+$/
const REGEXP_ONLY_CHARS = /^[a-zA-Z]+$/
const REGEXP_ONLY_DIGITS_AND_CHARS = /^[a-zA-Z0-9]+$/

const isInvalid = (input: HTMLInputElement) => input.hasAttribute('data-invalid') || input.getAttribute('aria-invalid') === 'true'
const isWhole = (input: HTMLInputElement) => input.value.length > 0 && input.value.length === input.maxLength

/**
 * A whole code turned down (`invalid` on its Field, or `aria-invalid`): the field shakes once and, while it has focus,
 * the whole code is selected, so the next digit starts a new one. A code already invalid when it first shows is left still.
 */
function useRejection() {
  const root = useRef<HTMLDivElement | null>(null)
  const handled = useRef(false)

  const reject = useCallback((input: HTMLInputElement) => {
    const field = root.current
    if (!field) return
    handled.current = true
    field.removeAttribute('data-rejected')
    // Read so the browser drops the last shake before the next one starts.
    void field.offsetWidth
    field.setAttribute('data-rejected', '')
    if (input.ownerDocument.activeElement === input) input.select()
  }, [])

  const watch = useCallback(
    (field: HTMLDivElement | null) => {
      root.current = field
      const input = field?.querySelector('input')
      if (!field || !input) return
      let was = isInvalid(input)
      const observer = new MutationObserver(() => {
        const now = isInvalid(input)
        if (now && !was && isWhole(input)) reject(input)
        if (!now) field.removeAttribute('data-rejected')
        was = now
      })
      observer.observe(input, { attributes: true, attributeFilter: ['data-invalid', 'aria-invalid'] })
      // Back on a code that was turned down: all of it is selected again. A press then picks its own digit.
      const onFocus = () => {
        if (isInvalid(input) && isWhole(input)) input.select()
      }
      input.addEventListener('focus', onFocus)
      return () => {
        observer.disconnect()
        input.removeEventListener('focus', onFocus)
        root.current = null
      }
    },
    [reject],
  )

  // One digit changed in a whole code and turned down at once: `invalid` never went away, so the observer saw nothing.
  const committed = useCallback(() => {
    handled.current = false
    requestAnimationFrame(() => {
      const input = root.current?.querySelector('input')
      if (input && !handled.current && isInvalid(input) && isWhole(input)) reject(input)
    })
  }, [reject])

  return { watch, committed }
}

function InputOTP({
  className,
  containerClassName,
  ref,
  onValueCommit,
  ...props
}: WithClassName<ComponentProps<typeof OTPInput>> & {
  /** shadcn's name for the root's classes (its input-otp library had a container apart); joined with `className`. */
  containerClassName?: string
}) {
  const { watch, committed } = useRejection()
  const rootRef = useCallback(
    (field: HTMLDivElement | null) => {
      const stop = watch(field)
      const own = typeof ref === 'function' ? ref(field) : undefined
      if (ref && typeof ref === 'object') ref.current = field
      return () => {
        stop?.()
        if (typeof own === 'function') own()
        else if (typeof ref === 'function') ref(null)
        else if (ref) ref.current = null
      }
    },
    [ref, watch],
  )
  return (
    <OTPInput
      ref={rootRef}
      onValueCommit={(value, details) => {
        onValueCommit?.(value, details)
        committed()
      }}
      className={cn(
        // In a narrow container the slots give up width (down to a minimum) before the field overflows.
        'group/otp relative inline-flex w-max max-w-full items-center gap-(--space-8) data-disabled:cursor-not-allowed data-disabled:opacity-40',
        // After Keyframery's: one ring glides to the active slot (340ms on the glide curve) and grows in as focus
        // arrives (from 0.75, 360ms on the bounce curve, the fade in 200ms). Where anchors aren't supported, the
        // active slot draws its own ring.
        "[anchor-scope:--kit-otp] before:pointer-events-none before:absolute before:z-1 before:content-[''] before:rounded-[min(var(--radius-input),var(--radius-surface))]",
        'before:outline-2 before:outline-offset-2 before:outline-(--ring) has-[input:is([data-invalid],[aria-invalid=true])]:before:outline-(--destructive)',
        'before:[position-anchor:--kit-otp] before:top-[anchor(top)] before:right-[anchor(right)] before:bottom-[anchor(bottom)] before:left-[anchor(left)] before:scale-75 before:opacity-0',
        'supports-[anchor-name:--kit-otp]:has-[[data-active]]:before:scale-100 supports-[anchor-name:--kit-otp]:has-[[data-active]]:before:opacity-100',
        'before:[transition:top_calc(340ms*var(--motion-speed))_var(--ease-glide),right_calc(340ms*var(--motion-speed))_var(--ease-glide),bottom_calc(340ms*var(--motion-speed))_var(--ease-glide),left_calc(340ms*var(--motion-speed))_var(--ease-glide),scale_calc(360ms*var(--motion-speed))_var(--ease-bounce),opacity_calc(200ms*var(--motion-speed))_var(--ease-out)] motion-reduce:before:transition-none!',
        // A code turned down shakes, and the ring steps aside while the whole code is selected (the slots show it).
        'data-rejected:animate-[kit-otp-shake_calc(420ms*var(--motion-speed))_var(--ease-out)] motion-reduce:animate-none!',
        'has-[[data-active]~[data-active]]:before:opacity-0!',
        containerClassName,
        className,
      )}
      {...props}
    />
  )
}

function InputOTPGroup({
  className,
  ...props
}: WithClassName<ComponentProps<typeof OTPInputGroup>>) {
  return (
    <OTPInputGroup className={cn('flex min-w-0 gap-(--space-8)', className)} {...props} />
  )
}

// After Keyframery's: a typed character rises 12px from half its size out of a 3px blur, 460ms on the bounce curve
// (the fade 220ms, the blur 260ms). Keyed by the character, so retyping a slot brings the new one in.
const charClass = [
  'inline-block',
  '[transition:scale_calc(460ms*var(--motion-speed))_var(--ease-bounce),translate_calc(460ms*var(--motion-speed))_var(--ease-bounce),filter_calc(260ms*var(--motion-speed))_var(--ease-out),opacity_calc(220ms*var(--motion-speed))_var(--ease-out)]',
  'starting:[scale:0.5] starting:[translate:0_12px] starting:blur-[3px] starting:opacity-0 motion-reduce:transition-none',
].join(' ')

type InputOTPSlotAppearance = 'outlined' | 'filled' | 'underline'

// Filled: a tint of the text colour, which shows on every design's canvas where --card can match it. Underline: only a
// line under the digit.
const slotAppearance: Record<InputOTPSlotAppearance, string> = {
  outlined: '',
  filled: 'bg-accent not-group-has-[input:is([data-invalid],[aria-invalid=true])]/otp:border-transparent!',
  underline: 'border-0 border-b-2 rounded-none outline-none!',
}

function InputOTPSlot({
  className,
  style,
  children,
  appearance = 'outlined',
  ...props
}: WithClassName<ComponentProps<typeof OTPInputSlot>> & {
  /** `outlined` is a box around each digit; `filled` a soft fill with no edge; `underline` a line beneath. */
  appearance?: InputOTPSlotAppearance
}) {
  return (
    <OTPInputSlot
      className={cn(
        'relative grid h-[52px] min-w-9 flex-[0_1_44px] place-items-center border border-border rounded-[min(var(--radius-input),var(--radius-surface))]',
        'text-foreground text-(length:--text-heading-sm) font-regular leading-none tracking-[0] tabular-nums',
        'transition-[border-color] duration-[calc(150ms*var(--motion-speed))] ease-out motion-reduce:transition-none',
        // An invalid code outlines every slot in the danger colour, the active one too.
        'data-active:not-group-has-[input:is([data-invalid],[aria-invalid=true])]/otp:border-(--brand) group-has-[input:is([data-invalid],[aria-invalid=true])]/otp:border-(--destructive)',
        'not-supports-[anchor-name:--kit-otp]:data-active:outline-2 not-supports-[anchor-name:--kit-otp]:data-active:outline-offset-2 outline-(--ring) group-has-[input:is([data-invalid],[aria-invalid=true])]/otp:outline-(--destructive)',
        'data-active:[anchor-name:--kit-otp]',
        // The whole code selected, as after it was turned down: every slot is tinted, since the next digit replaces them all.
        'group-has-[[data-active]~[data-active]]/otp:data-active:bg-(--selected) group-has-[[data-active]~[data-active]]/otp:group-has-[input:is([data-invalid],[aria-invalid=true])]/otp:data-active:bg-(--destructive-soft)',
        // After Keyframery's: the whole code typed, the characters hop one after another (560ms, 60ms apart). Not when
        // it's turned down.
        'group-data-complete/otp:not-group-has-[input:is([data-invalid],[aria-invalid=true])]/otp:animate-[kit-otp-wave_calc(560ms*var(--motion-speed))_var(--ease-out)_calc(var(--otp-i,0)*60ms*var(--motion-speed))] motion-reduce:animate-none!',
        slotAppearance[appearance],
        className,
      )}
      style={{ ...({ '--otp-i': props.index ?? 0 } as CSSProperties), ...style }}
      // As shadcn's: data-active="true" on the active slot, for a selector that reads the value.
      render={(slotProps, state) => <div {...slotProps} data-active={state.active ? 'true' : undefined} />}
      {...props}
    >
      {(state) => (
        <>
          {typeof children === 'function'
            ? children(state)
            : (children ??
              (state.char ? (
                <span key={state.char} className={charClass}>
                  {state.char}
                </span>
              ) : null))}
          {/* As shadcn's, the fake caret is an element (input-otp-caret), so a page can style it. */}
          {state.hasFakeCaret && (
            <div data-slot="input-otp-caret" className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="h-[22px] w-px bg-(--brand) animate-[kit-caret-blink_1s_steps(1)_infinite] motion-reduce:animate-none!" />
            </div>
          )}
        </>
      )}
    </OTPInputSlot>
  )
}

function InputOTPSeparator({
  className,
  children,
  ...props
}: WithClassName<ComponentProps<typeof OTPInputSeparator>>) {
  return (
    <OTPInputSeparator
      className={cn('grid place-items-center text-(--subtle-foreground) [&_svg]:size-4 [&_svg]:[--icon-size:16px]', className)}
      {...props}
    >
      {children ?? (
        <Icon name="minus" />
      )}
    </OTPInputSeparator>
  )
}

export {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
  REGEXP_ONLY_CHARS,
  REGEXP_ONLY_DIGITS,
  REGEXP_ONLY_DIGITS_AND_CHARS,
}
