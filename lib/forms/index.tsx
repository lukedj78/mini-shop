'use client'

import { createFormHook, createFormHookContexts, revalidateLogic } from '@tanstack/react-form'
import { unstable_rethrow } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useEffect, useRef, type ComponentProps, type ReactNode } from 'react'
import type { z } from 'zod'
import { forgetBroken, noticeUpdate, whichPage } from '@/components/shop/action'
import { Alert, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Rating } from '@/components/ui/rating'
import { Textarea } from '@/components/ui/textarea'

// The one way to write a form here: a zod schema whose messages are already in the page's language, `useShopForm`, and
// the parts below. Errors appear after the first attempt to send and then follow the typing; the button is never
// disabled for a mistake, because pressing it is how a person finds out what is missing.

const { fieldContext, formContext, useFieldContext, useFormContext } = createFormHookContexts()

/** The first error of the field in use, as text. */
export function useFieldMessage() {
  const [first] = useFieldContext<unknown>().state.meta.errors as unknown[]
  if (!first) return undefined
  return typeof first === 'string' ? first : (first as { message: string }).message
}

type TextFieldProps = Omit<ComponentProps<typeof Input>, 'value' | 'onChange' | 'onBlur' | 'name'> & {
  label: ReactNode
  description?: ReactNode
  /** The button that sends this field: beside its box (see Field's `action`). */
  action?: ReactNode
  grow?: boolean
}

function TextField({ label, description, action, grow, ...props }: TextFieldProps) {
  const field = useFieldContext<string>()
  const message = useFieldMessage()
  // No blur handler: leaving the field would take the server's answer away, and the page would move under the click.
  return (
    <Field name={field.name} invalid={Boolean(message)} action={action} grow={grow}>
      <FieldLabel>{label}</FieldLabel>
      <Input value={field.state.value} onChange={(event) => field.handleChange(event.target.value)} {...props} />
      {description && <FieldDescription>{description}</FieldDescription>}
      {message && <FieldError match>{message}</FieldError>}
    </Field>
  )
}

type TextAreaFieldProps = Omit<ComponentProps<typeof Textarea>, 'value' | 'onChange' | 'onBlur' | 'name'> & { label: ReactNode; description?: ReactNode }

function TextAreaField({ label, description, ...props }: TextAreaFieldProps) {
  const field = useFieldContext<string>()
  const message = useFieldMessage()
  return (
    <Field name={field.name} invalid={Boolean(message)}>
      <FieldLabel>{label}</FieldLabel>
      <Textarea value={field.state.value} onChange={(event) => field.handleChange(event.target.value)} {...props} />
      {description && <FieldDescription>{description}</FieldDescription>}
      {message && <FieldError match>{message}</FieldError>}
    </Field>
  )
}

type RatingFieldProps = Omit<ComponentProps<typeof Rating>, 'value' | 'onValueChange' | 'name'> & { label: ReactNode }

/** Stars to pick from. Null until the person picks. */
function RatingField({ label, ...props }: RatingFieldProps) {
  const field = useFieldContext<number | null>()
  const message = useFieldMessage()
  return (
    <Field name={field.name} invalid={Boolean(message)}>
      <FieldLabel>{label}</FieldLabel>
      <Rating value={field.state.value} onValueChange={(value) => field.handleChange(value)} {...props} />
      {message && <FieldError match>{message}</FieldError>}
    </Field>
  )
}

type Sendable = {
  store: object
  state: { fieldMeta: object; isSubmitting: boolean; isPristine: boolean }
  setFieldMeta: (name: never, update: (meta: { errorMap: object }) => never) => void
  handleSubmit: () => Promise<void>
}

/** When each form was last emptied after sending. By store, which every handle on a form shares. */
const emptiedAt = new WeakMap<object, number>()
/** A second press this close to the first, on a box just emptied, is the same press. */
const SAME_PRESS = 1000

/** Sends the form, once at a time: pressed again while it leaves, it would send what is left of it. What the server refused last time may be fine by now, so its answers are dropped and it is asked again. */
export function sendForm(form: unknown) {
  const { store, state, setFieldMeta, handleSubmit } = form as Sendable
  if (state.isSubmitting || (state.isPristine && performance.now() - (emptiedAt.get(store) ?? -Infinity) < SAME_PRESS)) return
  forgetBroken()
  for (const name of Object.keys(state.fieldMeta)) {
    setFieldMeta(name as never, (meta) => ({ ...meta, errorMap: { ...meta.errorMap, onSubmit: undefined } }) as never)
  }
  void handleSubmit()
}

/** Stands for a request that broke on the way: no network, or a fault of the server. */
const NOT_SENT = 'not-sent'
/** Stands for a page older than the shop: the notice at the foot of the page says it. */
const OUTDATED = 'outdated'

function Form({ children, className }: { children: ReactNode; className?: string }) {
  const t = useTranslations('Form')
  const form = useFormContext()
  const ref = useRef<HTMLFormElement>(null)
  return (
    <form
      ref={ref}
      noValidate
      className={className}
      onSubmit={(event) => {
        event.preventDefault()
        sendForm(form)
      }}
    >
      <form.Subscribe selector={(state) => !state.isSubmitting && state.errorMap.onSubmit === NOT_SENT}>
        {(notSent) =>
          notSent && (
            <Alert variant="destructive" role="alert">
              <AlertTitle>{t('notSent')}</AlertTitle>
            </Alert>
          )
        }
      </form.Subscribe>
      {children}
      <form.Subscribe selector={(state) => (state.isSubmitting || state.isValid ? 0 : state.submissionAttempts)}>
        {(refused) => <FocusFirstInvalid attempt={refused} form={ref} />}
      </form.Subscribe>
    </form>
  )
}

/** Moves to the first wrong field after an attempt that was refused: a screen reader then reads its message. */
function FocusFirstInvalid({ attempt, form }: { attempt: number; form: React.RefObject<HTMLFormElement | null> }) {
  useEffect(() => {
    if (attempt > 0) form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [attempt, form])
  return null
}

function SubmitButton({ children, ...props }: ComponentProps<typeof Button>) {
  const form = useFormContext()
  return (
    <form.Subscribe selector={(state) => state.isSubmitting}>
      {(sending) => (
        <Button type="submit" variant="outline" pending={sending} {...props}>
          {children}
        </Button>
      )}
    </form.Subscribe>
  )
}

const { useAppForm } = createFormHook({ fieldContext, formContext, fieldComponents: { TextField, TextAreaField, RatingField }, formComponents: { Form, SubmitButton } })

/** Messages by field, when the server refuses what the schema let through. */
export type Refusals<Values> = Partial<Record<keyof Values & string, string>>

type ShopFormOptions<Values> = {
  schema: z.ZodType<unknown, Values>
  defaultValues: Values
  /** Sends the values. Returns nothing when all went well, or a message for each field that didn't. */
  submit: (values: Values) => Promise<Refusals<Values> | void>
  /** Empties the form once the values are sent, for one that is used again and again. */
  resetAfterSubmit?: boolean
}

export function useShopForm<Values>({ schema, defaultValues, submit, resetAfterSubmit = false }: ShopFormOptions<Values>) {
  return useAppForm({
    defaultValues,
    validationLogic: revalidateLogic(),
    canSubmitWhenInvalid: true,
    onSubmit: ({ formApi }) => {
      if (!resetAfterSubmit) return
      formApi.reset()
      emptiedAt.set(formApi.store, performance.now())
    },
    validators: {
      onDynamic: schema,
      onSubmitAsync: async ({ value }) => {
        const from = whichPage()
        try {
          const refusals = await submit(value)
          return refusals ? { fields: refusals } : undefined
        } catch (error) {
          // A redirect from the action arrives as an error too, and Next needs it back.
          unstable_rethrow(error)
          console.error(error)
          return { form: noticeUpdate(error, from) ? OUTDATED : NOT_SENT, fields: {} }
        }
      },
    },
  })
}

export { useFieldContext }
