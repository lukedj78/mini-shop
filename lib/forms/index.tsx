'use client'

import { createFormHook, createFormHookContexts, revalidateLogic } from '@tanstack/react-form'
import { useEffect, useRef, type ComponentProps, type ReactNode } from 'react'
import type { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

// The one way to write a form here: a zod schema whose messages are already in the page's language, `useShopForm`, and
// the parts below. Errors appear after the first attempt to send and then follow the typing; the button is never
// disabled for a mistake, because pressing it is how a person finds out what is missing.

const { fieldContext, formContext, useFieldContext, useFormContext } = createFormHookContexts()

/** The first error of the field in use, as text. */
export function useFieldMessage() {
  const [first] = useFieldContext<string>().state.meta.errors as unknown[]
  if (!first) return undefined
  return typeof first === 'string' ? first : (first as { message: string }).message
}

type TextFieldProps = Omit<ComponentProps<typeof Input>, 'value' | 'onChange' | 'onBlur' | 'name'> & { label: ReactNode; description?: ReactNode }

function TextField({ label, description, ...props }: TextFieldProps) {
  const field = useFieldContext<string>()
  const message = useFieldMessage()
  // No blur handler: leaving the field would take the server's answer away, and the page would move under the click.
  return (
    <Field name={field.name} invalid={Boolean(message)}>
      <FieldLabel>{label}</FieldLabel>
      <Input value={field.state.value} onChange={(event) => field.handleChange(event.target.value)} {...props} />
      {description && <FieldDescription>{description}</FieldDescription>}
      {message && <FieldError match>{message}</FieldError>}
    </Field>
  )
}

function Form({ children, className }: { children: ReactNode; className?: string }) {
  const form = useFormContext()
  const ref = useRef<HTMLFormElement>(null)
  return (
    <form
      ref={ref}
      noValidate
      className={className}
      onSubmit={(event) => {
        event.preventDefault()
        void form.handleSubmit()
      }}
    >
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

const { useAppForm } = createFormHook({ fieldContext, formContext, fieldComponents: { TextField }, formComponents: { Form, SubmitButton } })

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
      if (resetAfterSubmit) formApi.reset()
    },
    validators: {
      onDynamic: schema,
      onSubmitAsync: async ({ value }) => {
        const refusals = await submit(value)
        return refusals ? { fields: refusals } : undefined
      },
    },
  })
}

export { useFieldContext }
