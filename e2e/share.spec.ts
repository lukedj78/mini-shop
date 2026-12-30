import { expect, test, type Page } from '@playwright/test'

const field = (page: Page) => page.getByRole('textbox', { name: 'Copia l’indirizzo da qui' })

/** A device with its own sharing: keeps what it is given, or ends as it is told. */
const withSharing = (page: Page, fails = '') =>
  page.addInitScript((name) => {
    const given: unknown[] = []
    Object.assign(window, { given })
    navigator.share = async (data) => {
      given.push(data)
      if (name) throw new DOMException('', name)
    }
  }, fails)
const given = (page: Page) => page.evaluate(() => (window as unknown as { given: unknown[] }).given)

for (const { path, share, copied } of [
  { path: '/projects/trottola', share: 'Condividi', copied: 'Indirizzo copiato' },
  { path: '/en/projects/trottola', share: 'Share', copied: 'Address copied' },
]) {
  test(`a computer copies the address of the project alone, and says so, from ${path}`, async ({ page, context, baseURL }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await withSharing(page)
    await page.goto(`${path}?from=a-friend#recensioni`)
    await page.getByRole('button', { name: share }).press('Enter')
    await expect(page.getByRole('button', { name: copied })).toBeFocused()
    await expect(page.getByRole('status').filter({ hasText: copied })).toHaveCount(1)
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(`${baseURL}${path}`)
    expect(await given(page)).toEqual([])
    await expect(page.getByRole('button', { name: share })).toBeVisible()
  })
}

test('a refused copy shows the address, ready to be copied by hand', async ({ page, baseURL }) => {
  await page.addInitScript(() => {
    navigator.clipboard.writeText = () => Promise.reject(new DOMException('', 'NotAllowedError'))
  })
  await page.goto('/projects/trottola')
  await page.getByRole('button', { name: 'Condividi' }).click()
  await expect(field(page)).toHaveValue(`${baseURL}/projects/trottola`)
  await expect(field(page)).toBeFocused()
  expect(await page.evaluate(() => getSelection()?.toString())).toBe(`${baseURL}/projects/trottola`)
})

test.describe('on a phone', () => {
  test.use({ viewport: { width: 320, height: 640 }, hasTouch: true, isMobile: true })

  test('opens the phone’s own sharing', async ({ page, baseURL }) => {
    await withSharing(page)
    await page.goto('/projects/trottola')
    await page.getByRole('button', { name: 'Condividi' }).tap()
    expect(await given(page)).toEqual([{ title: 'Trottola', url: `${baseURL}/projects/trottola` }])
    await expect(field(page)).toHaveCount(0)
  })

  test('closing it without sending says nothing', async ({ page }) => {
    await withSharing(page, 'AbortError')
    // A copy would be kept beside what the sharing was given.
    await page.addInitScript(() => {
      navigator.clipboard.writeText = async (text) => void (window as unknown as { given: unknown[] }).given.push(text)
    })
    await page.goto('/projects/trottola')
    await page.getByRole('button', { name: 'Condividi' }).tap()
    // A second press is taken only once the first is over: two sharings, and nothing copied between them.
    await expect(async () => {
      await page.getByRole('button', { name: 'Condividi' }).tap({ timeout: 500 })
      expect((await given(page)).length).toBeGreaterThan(1)
    }).toPass()
    expect((await given(page)).filter((it) => typeof it === 'string')).toEqual([])
    await expect(page.getByRole('status').filter({ hasText: 'Indirizzo copiato' })).toHaveCount(0)
    await expect(field(page)).toHaveCount(0)
  })

  test('when it fails the address is copied, or shown, and stays on the screen with large text', async ({ page }) => {
    await withSharing(page, 'NotAllowedError')
    await page.addInitScript(() => {
      navigator.clipboard.writeText = () => Promise.reject(new DOMException('', 'NotAllowedError'))
    })
    await page.goto('/projects/trottola')
    await page.getByRole('button', { name: 'Condividi' }).tap()
    await expect(field(page)).toBeVisible()
    await page.addStyleTag({ content: 'html { font-size: 200% }' })
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0)
  })
})

test('a shared link shows the drawing, the name and the price, in its language', async ({ page, request, baseURL }) => {
  const read = (property: string) => page.locator(`meta[property="${property}"]`).getAttribute('content')
  for (const { path, title, picture } of [
    { path: '/projects/vaso-a-spirale', title: 'Vaso a spirale, 3,90\u00a0€', picture: '/api/preview/it/vaso-a-spirale' },
    { path: '/en/projects/vaso-a-spirale', title: 'Spiral vase, €3.90', picture: '/api/preview/en/vaso-a-spirale' },
  ]) {
    await page.goto(path)
    expect(await read('og:title')).toBe(title)
    expect(await read('og:url')).toBe(`${baseURL}${path}`)
    expect(await read('og:image')).toBe(`${baseURL}${picture}`)
    const answer = await request.get(picture, { maxRedirects: 0 })
    expect([answer.status(), answer.headers()['content-type']]).toEqual([200, 'image/png'])
  }
  for (const wrong of ['/api/preview/it/drago', '/api/preview/fr/trottola', '/api/preview/it/..%2Fhero']) expect((await request.get(wrong)).status()).toBe(404)
})

test('the drawing in the preview keeps its proportions, wide or tall', async ({ page }) => {
  await page.goto('/')
  for (const id of ['trottola', 'vaso-a-spirale', 'razzo-da-scrivania']) {
    const { shown, wanted } = await page.evaluate(async (id) => {
      const load = async (src: string) => {
        const image = new Image()
        image.src = src
        await image.decode()
        return image
      }
      // How far the lines reach in the half of the picture that holds the drawing.
      const reach = (paint: (context: CanvasRenderingContext2D) => void) => {
        const canvas = Object.assign(document.createElement('canvas'), { width: 640, height: 630 })
        const context = canvas.getContext('2d')!
        context.fillStyle = '#141414'
        context.fillRect(0, 0, 640, 630)
        paint(context)
        const { data } = context.getImageData(0, 0, 640, 630)
        const [across, down] = [new Set<number>(), new Set<number>()]
        data.forEach((red, at) => {
          if (at % 4 || red <= 60) return
          across.add((at / 4) % 640)
          down.add(Math.floor(at / 4 / 640))
        })
        return { width: Math.max(...across) - Math.min(...across), height: Math.max(...down) - Math.min(...down) }
      }
      const [preview, drawing] = await Promise.all([load(`/api/preview/it/${id}`), load(`/art/${id}.svg`)])
      const scale = Math.min(560 / drawing.naturalWidth, 510 / drawing.naturalHeight)
      return {
        shown: reach((context) => context.drawImage(preview, 0, 0)),
        wanted: reach((context) => context.drawImage(drawing, 60, 60, drawing.naturalWidth * scale, drawing.naturalHeight * scale)),
      }
    }, id)
    expect(Math.abs(shown.width - wanted.width), `${id}: ${JSON.stringify({ shown, wanted })}`).toBeLessThan(6)
    expect(Math.abs(shown.height - wanted.height), `${id}: ${JSON.stringify({ shown, wanted })}`).toBeLessThan(6)
  }
})
