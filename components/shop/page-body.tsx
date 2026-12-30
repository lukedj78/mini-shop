/** The 1200px column every page but the opening plate sits in. */
export function PageBody({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-300 flex-col gap-panel px-item pt-part pb-section md:gap-part md:pt-section md:pb-page xl:px-0">
      {children}
    </div>
  )
}

export function PageTitle({ children }: { children: React.ReactNode }) {
  return <h1 className="max-w-full text-heading-lg leading-heading-lg font-light">{children}</h1>
}
