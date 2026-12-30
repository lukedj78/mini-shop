# US-17 — Come visitatore, voglio condividere un progetto con un pulsante, così lo mando a chi potrebbe volerlo.

`Condividi`, under the price on a project's page: the device's own sharing on a phone or a tablet, the clipboard on a computer, the address in a field where neither works. A shared link has a picture with the drawing, the name and the price.

## Sub-features

- `us-17-copy` the address of the project alone, in the page's language
- `us-17-by-hand` a refused copy shows the address, selected
- `us-17-preview` the picture and the words beside a shared link

## How to get to it (user POV)

- A7 Pagina di un progetto — `Condividi` on `/projects/[id]` (visitor)
- The picture alone: `/api/preview/it/trottola`

## Driving it with `drive.mjs`

- **Copy, by hand, preview.** Run:

  ```bash
  node .claude/skills/verify-web/scripts/drive.mjs us-17 <<'JS'
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/en/projects/trottola#recensioni')
  await page.getByRole('button', { name: 'Share' }).click()
  await expect(page.getByRole('button', { name: 'Address copied' })).toBeVisible()
  const copied = await page.evaluate(() => navigator.clipboard.readText())
  expect(new URL(copied).pathname + new URL(copied).hash).toBe('/en/projects/trottola')
  await shot('copied')
  await page.evaluate(() => { navigator.clipboard.writeText = () => Promise.reject(new Error('refused')) })
  await page.getByRole('button', { name: /Share|Address copied/ }).click()
  await expect(page.getByRole('textbox', { name: 'Copy the address from here' })).toHaveValue(copied)
  await shot('by-hand')
  const picture = await page.locator('meta[property="og:image"]').getAttribute('content')
  await page.goto(new URL(picture).pathname)
  await shot('preview')
  JS
  ```

## Gotchas

- The phone's own panel can't be opened from here: `e2e/share.spec.ts` puts a made-up one in its place.
- The picture is kept for an hour by whoever asks for it: a new price is seen after that.
