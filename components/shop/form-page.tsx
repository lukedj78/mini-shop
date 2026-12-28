/** A form with a panel beside it, under it on a phone. */
export function FormColumns({ form, aside }: { form: React.ReactNode; aside: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 items-start gap-panel lg:grid-cols-[minmax(0,1fr)_390px] lg:gap-page">
      <div className="flex w-full max-w-120 flex-col gap-panel">{form}</div>
      {aside}
    </div>
  )
}

export function PlatePanel({ title, text, children }: { title: string; text: string; children?: React.ReactNode }) {
  return (
    <section aria-label={title} data-surface="plate" className="flex flex-col gap-item p-row md:p-panel">
      <h2 className="text-heading leading-heading">{title}</h2>
      <p className="text-muted-foreground">{text}</p>
      {children}
    </section>
  )
}
