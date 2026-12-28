# US-7 — Come visitatore, voglio creare un account con dati inventati, così posso pagare senza usare quelli dimostrativi.

A visitor creates an account with a made-up name and an address that ends with `@example.com`, confirmed by a code from the demo inbox.

## Sub-features

- `us-7-b2-error` error state of B2 Registrazione
- `us-7-create` a new account
- `us-7-refused` a real address, or one already taken

## How to get to it (user POV)

- B2 Registrazione — `/register` (visitor)

## Driving it with `drive.mjs`

Preconditions:

- signed out

- **Refused, then created.** Run:

  ```bash
  node .claude/skills/verify-web/scripts/drive.mjs us-7 <<'JS'
  const email = `verify-${Date.now()}@example.com`
  await page.goto('/register')
  await page.getByLabel('Nome').fill('Verifica')
  await page.getByLabel('Email').fill('prova@posta.it')
  await page.getByRole('button', { name: 'Ricevi un codice' }).click()
  await expect(page.getByText('Usa un indirizzo che finisce con @example.com.').first()).toBeVisible()
  await shot('refused')
  await page.getByLabel('Email').fill(email)
  await page.getByRole('button', { name: 'Ricevi un codice' }).click()
  const code = (await page.getByTestId('inbox-code').textContent()).replace(/\s/g, '')
  await page.getByRole('textbox', { name: 'Codice' }).fill(code)
  await page.getByRole('button', { name: 'Conferma' }).click()
  await page.getByRole('link', { name: 'Non ora' }).click()
  await expect(page.getByRole('link', { name: 'Ordini' })).toBeVisible()
  await shot('created')
  rows('select name, email from user')
  JS
  ```

 The new address is in the table, `prova@posta.it` is not.

## Gotchas

- The account is made when the code is confirmed, not when it is asked for.
