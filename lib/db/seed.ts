import type { Database } from './open'
import { user } from './auth-schema'
import { discountCodes, orderLines, orders, products } from './schema'

export const PRODUCTS: (typeof products.$inferInsert)[] = [
  {
    id: 'vaso-a-spirale',
    nameIt: 'Vaso a spirale',
    nameEn: 'Spiral vase',
    descriptionIt: 'Cinque lobi che ruotano salendo. Si stampa senza supporti.',
    descriptionEn: 'Five lobes that turn as they rise. Prints without supports.',
    printMinutes: 340,
    priceCents: 390,
    position: 1,
    labels: ['home', 'decoration'],
  },
  {
    id: 'ingranaggio-a-sedici-denti',
    nameIt: 'Ingranaggio a sedici denti',
    nameEn: 'Sixteen-tooth gear',
    descriptionIt: 'Denti dritti, si stampa piatto sul piano.',
    descriptionEn: 'Straight teeth, prints flat on the bed.',
    printMinutes: 70,
    priceCents: 135,
    position: 2,
    labels: ['mechanics'],
  },
  {
    id: 'paralume-a-coste',
    nameIt: 'Paralume a coste',
    nameEn: 'Ribbed lampshade',
    descriptionIt: 'Ventiquattro coste sottili, da provare in un filamento chiaro.',
    descriptionEn: 'Twenty-four thin ribs, best in a light filament.',
    printMinutes: 380,
    priceCents: 420,
    position: 3,
    labels: ['home', 'decoration'],
  },
  {
    id: 'manopola-zigrinata',
    nameIt: 'Manopola zigrinata',
    nameEn: 'Knurled knob',
    descriptionIt: 'Per un perno da 6 mm.',
    descriptionEn: 'For a 6 mm shaft.',
    printMinutes: 35,
    priceCents: 65,
    position: 4,
    labels: ['mechanics'],
  },
  {
    id: 'portapenne-esagonale',
    nameIt: 'Portapenne esagonale',
    nameEn: 'Hexagonal pen holder',
    descriptionIt: 'Sei facce in leggera torsione.',
    descriptionEn: 'Six sides with a slight twist.',
    printMinutes: 170,
    priceCents: 245,
    position: 5,
    labels: ['home', 'desk'],
  },
  {
    id: 'razzo-da-scrivania',
    nameIt: 'Razzo da scrivania',
    nameEn: 'Desk rocket',
    descriptionIt: 'Le quattro alette si stampano con il corpo.',
    descriptionEn: 'The four fins print together with the body.',
    printMinutes: 200,
    priceCents: 215,
    position: 6,
    labels: ['desk', 'decoration', 'game'],
  },
  {
    id: 'torre-degli-scacchi',
    nameIt: 'Torre degli scacchi',
    nameEn: 'Chess rook',
    descriptionIt: 'Base larga, si può riempire di sabbia.',
    descriptionEn: 'A wide base you can fill with sand.',
    printMinutes: 105,
    priceCents: 95,
    position: 7,
    labels: ['game'],
  },
  {
    id: 'trottola',
    nameIt: 'Trottola',
    nameEn: 'Spinning top',
    descriptionIt: 'Gira meglio con il riempimento al 100%.',
    descriptionEn: 'Spins best with 100% infill.',
    printMinutes: 50,
    priceCents: 35,
    position: 8,
    labels: ['game'],
  },
]

const day = (date: string) => new Date(`${date}T10:00:00+01:00`)

// Made-up people, on a domain reserved for examples.
const ADA = { id: 'demo-ada', name: 'Ada', email: 'ada@example.com' }
const GRACE = { id: 'demo-grace', name: 'Grace', email: 'grace@example.com' }

const DEMO_ORDERS = [
  { number: 1001, user: ADA, productId: 'razzo-da-scrivania', copies: 1, at: day('2026-12-20') },
  { number: 1002, user: GRACE, productId: 'vaso-a-spirale', copies: 2, at: day('2026-12-22') },
]

/** Fills an empty shop. A shop that already has products is left alone, so a restart changes nothing. */
export function seed(db: Database) {
  db.transaction(
    (tx) => {
      if (tx.select({ id: products.id }).from(products).limit(1).get()) return

      tx.insert(products).values(PRODUCTS).run()
      tx.insert(discountCodes)
        .values([
          { code: 'MINI15', percent: 15 },
          { code: 'ESTATE20', percent: 20, expiresAt: day('2026-09-01') },
        ])
        .run()
      tx.insert(user)
        .values([ADA, GRACE].map((person) => ({ ...person, emailVerified: true })))
        .run()

      for (const order of DEMO_ORDERS) {
        const product = PRODUCTS.find(({ id }) => id === order.productId)
        if (!product) throw new Error(`Demo order ${order.number} buys an unknown product: ${order.productId}`)
        const total = product.priceCents * order.copies
        tx.insert(orders)
          .values({
            number: order.number,
            userId: order.user.id,
            paymentKey: `demo-${order.number}`,
            subtotalCents: total,
            discountPercent: 0,
            discountCents: 0,
            totalCents: total,
            createdAt: order.at,
          })
          .run()
        tx.insert(orderLines)
          .values({
            orderNumber: order.number,
            position: 1,
            productId: product.id,
            nameIt: product.nameIt,
            nameEn: product.nameEn,
            unitPriceCents: product.priceCents,
            copies: order.copies,
          })
          .run()
      }
    },
    { behavior: 'immediate' },
  )
}
