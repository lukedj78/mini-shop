'use client'

import { useState } from 'react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { Button } from '@/components/ui/button'
import { Drawer, DrawerBody, DrawerContent, DrawerHeader, DrawerTitle } from '@/components/ui/drawer'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp'
import { Message, MessageContent } from '@/components/ui/message'
import { NumberInput, NumberInputControl, NumberInputDecrement, NumberInputGroup, NumberInputIncrement } from '@/components/ui/number-input'
import { Separator } from '@/components/ui/separator'

const DIGITS = [0, 1, 2, 3, 4, 5]

export function Actions() {
  return (
    <div className="flex flex-wrap items-center gap-item">
      <Button variant="outline">Aggiungi</Button>
      <Button variant="outline" disabled>
        Non disponibile
      </Button>
      <Button variant="outline" pending>
        In corso
      </Button>
      <Button variant="link-ink">Togli</Button>
    </div>
  )
}

export function Inputs() {
  const [code, setCode] = useState('418')
  return (
    <div className="grid gap-panel md:grid-cols-2">
      <Field>
        <FieldLabel>Email</FieldLabel>
        <Input type="email" placeholder="nome@example.com" />
        <FieldDescription>Solo indirizzi inventati.</FieldDescription>
      </Field>
      <Field invalid>
        <FieldLabel>Codice sconto</FieldLabel>
        <Input defaultValue="ESTATE20" />
        <FieldError match>Questo codice è scaduto.</FieldError>
      </Field>
      <Field>
        <FieldLabel>Copie</FieldLabel>
        <NumberInput defaultValue={3} min={1} max={99}>
          <NumberInputGroup>
            <NumberInputDecrement aria-label="Una copia in meno" />
            <NumberInputControl />
            <NumberInputIncrement aria-label="Una copia in più" />
          </NumberInputGroup>
        </NumberInput>
      </Field>
      <Field>
        <FieldLabel>Codice di accesso</FieldLabel>
        <InputOTP maxLength={6} value={code} onValueChange={setCode}>
          <InputOTPGroup>
            {DIGITS.map((index) => (
              <InputOTPSlot key={index} index={index} />
            ))}
          </InputOTPGroup>
        </InputOTP>
      </Field>
    </div>
  )
}

export function Feedback() {
  return (
    <div className="flex flex-col gap-item">
      <Alert variant="destructive">
        <AlertTitle>La carta è stata rifiutata.</AlertTitle>
        <AlertDescription>Non hai pagato niente e il carrello è rimasto com’era.</AlertDescription>
      </Alert>
      <Alert variant="success">
        <AlertTitle>Pagamento riuscito. I file sono pronti da scaricare.</AlertTitle>
      </Alert>
      <Separator />
    </div>
  )
}

export function Conversation() {
  return (
    <div className="flex max-w-120 flex-col gap-row">
      <Message align="end">
        <MessageContent>
          <Bubble variant="secondary" align="end">
            <BubbleContent>Cerco qualcosa per la scrivania.</BubbleContent>
          </Bubble>
        </MessageContent>
      </Message>
      <Message>
        <MessageContent>
          <Bubble variant="ghost">
            <BubbleContent>Ti consiglio il portapenne esagonale.</BubbleContent>
          </Bubble>
        </MessageContent>
      </Message>
    </div>
  )
}

export function Overlay() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Apri un pannello
      </Button>
      <Drawer side="right" open={open} onOpenChange={setOpen}>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Pannello</DrawerTitle>
          </DrawerHeader>
          <DrawerBody>Entra da destra e si chiude con Esc.</DrawerBody>
        </DrawerContent>
      </Drawer>
    </>
  )
}
