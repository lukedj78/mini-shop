import type { Metadata } from 'next'
import { ButtonLink } from '@/components/shop/button-link'
import { PageBody } from '@/components/shop/page-body'
import { Actions, Conversation, Feedback, Inputs, Overlay } from './_components/specimens'

// A page for who works on the shop, in Italian only: it proves that DESIGN.md's tokens reach the components.
export const metadata: Metadata = { title: 'Stile' }

const PAIRS = [
  { name: 'Inchiostro su carta', className: 'bg-background text-foreground', ratio: '16,8:1' },
  { name: 'Testo secondario su carta', className: 'bg-background text-muted-foreground', ratio: '5,8:1' },
  { name: 'Inchiostro su velo', className: 'bg-veil text-foreground', ratio: '14,4:1' },
  { name: 'Errore su bianco', className: 'bg-card text-destructive', ratio: '7,3:1' },
  { name: 'Successo su bianco', className: 'bg-card text-success', ratio: '7,2:1' },
]

const TYPE = [
  { token: 'display', className: 'text-display leading-display font-light', text: 'Stampalo tu.' },
  { token: 'heading-lg', className: 'text-heading-lg leading-heading-lg font-light', text: 'Otto progetti' },
  { token: 'heading', className: 'text-heading leading-heading', text: 'Riepilogo' },
  { token: 'subheading', className: 'text-subheading leading-subheading', text: 'Scegli quante copie vuoi stampare.' },
  { token: 'body', className: 'text-body', text: 'Cinque lobi che ruotano salendo.' },
  { token: 'label', className: 'caption-label', text: '5 h 40 min di stampa' },
]

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-panel border-t border-border pt-panel">
      <h2 className="text-heading leading-heading">{title}</h2>
      {children}
    </section>
  )
}

export default function ShowcasePage() {
  return (
    <PageBody>
      <div className="flex flex-col items-start gap-row">
        <h1 className="max-w-full text-display leading-display font-light">Carta, inchiostro e un solo strato acceso.</h1>
        <p className="max-w-[min(60ch,100%)] text-muted-foreground">I componenti del negozio con i token di .workflow/DESIGN.md.</p>
        <ButtonLink href="/">Vai al negozio</ButtonLink>
      </div>
      <Section title="Colori">
        <ul className="grid gap-item md:grid-cols-3">
          {PAIRS.map((pair) => (
            <li key={pair.name} className={`flex flex-col gap-hair border border-border-muted p-row ${pair.className}`}>
              <span>{pair.name}</span>
              <span className="caption-label">{pair.ratio}</span>
            </li>
          ))}
          <li data-surface="plate" className="flex flex-col gap-hair p-row">
            <span>Bianco sulla tavola</span>
            <span className="caption-label text-muted-foreground">18,4:1</span>
          </li>
        </ul>
      </Section>
      <Section title="Caratteri">
        <dl className="flex flex-col gap-panel">
          {TYPE.map((step) => (
            <div key={step.token} className="flex flex-col gap-tight">
              <dt className="caption-label text-muted-foreground">{step.token}</dt>
              <dd className={step.className}>{step.text}</dd>
            </div>
          ))}
        </dl>
      </Section>
      <Section title="Azioni">
        <Actions />
        <div data-surface="plate" className="p-panel">
          <Actions />
        </div>
      </Section>
      <Section title="Campi">
        <Inputs />
      </Section>
      <Section title="Esiti">
        <Feedback />
      </Section>
      <Section title="Conversazione">
        <Conversation />
      </Section>
      <Section title="Pannelli">
        <div>
          <Overlay />
        </div>
      </Section>
    </PageBody>
  )
}
