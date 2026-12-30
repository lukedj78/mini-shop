import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { hasLocale } from 'next-intl'
import { ImageResponse } from 'next/og'
import { formats } from '@/i18n/formats'
import { routing } from '@/i18n/routing'
import { getDb } from '@/lib/db'
import { listProducts } from '@/lib/shop/catalogue'
import { PREVIEW } from '@/lib/shop/preview'

/** The picture shown beside a shared link: the project's drawing, its name and its price. */
export async function GET(_request: Request, { params }: RouteContext<'/api/preview/[locale]/[id]'>) {
  const { locale, id } = await params
  // Only a project on sale reaches the disk: the address never becomes a file name by itself.
  const project = hasLocale(routing.locales, locale) ? listProducts(getDb(), locale).find((each) => each.id === id) : undefined
  if (!project) return new Response(null, { status: 404 })

  const drawing = await readFile(path.join(process.cwd(), 'public/art', `${project.id}.svg`), 'base64')
  return new ImageResponse(
    // `tw`: this is a picture, drawn away from the page and its stylesheet.
    <div tw="flex h-full w-full bg-[#141414] p-[60px] text-[#F5F4F2]">
      {/* eslint-disable-next-line @next/next/no-img-element -- drawn into a picture, never loaded by a browser */}
      <img src={`data:image/svg+xml;base64,${drawing}`} alt="" width={560} height={510} />
      <div tw="flex flex-1 flex-col justify-center pl-[60px]">
        <div tw="text-[60px] leading-tight">{project.name}</div>
        <div tw="mt-[28px] text-[40px]">{new Intl.NumberFormat(locale, formats.number.price).format(project.priceCents / 100)}</div>
        <div tw="mt-[60px] text-[26px] text-[#A8A4A0]">Mini Shop</div>
      </div>
    </div>,
    // An hour, not the year it has by default: the price may change.
    { ...PREVIEW, headers: { 'Cache-Control': 'public, max-age=3600' } },
  )
}
