# US-3 — Come cliente, voglio entrare con il mio account, così posso pagare e ritrovare i miei ordini.

A customer signs in with a six-digit code or a passkey. There is no password and no email is sent: the code shows up in the demo inbox on the page.

## Sub-features

- `us-3-b1-error` error state of B1 Accesso
- `us-3-b3-error` error state of B3 Crea una passkey
- `us-3-code` sign in with a code
- `us-3-wrong` a wrong code, and five of them
- `us-3-passkey` create a passkey and sign in with it

## How to get to it (user POV)

- B1 Accesso — `/login` (visitor)
- B3 Crea una passkey — `/passkey` (customer)

## Driving it with `drive.mjs`

Preconditions:

- signed out

- **Wrong, then right.** Run:

  ```bash
  node .claude/skills/verify-web/scripts/drive.mjs us-3 <<'JS'
  await page.goto('/login?next=/orders')
  await page.getByRole('button', { name: 'Usa questo' }).click()
  const code = (await page.getByTestId('inbox-code').textContent()).replace(/\s/g, '')
  const field = page.getByRole('textbox', { name: 'Codice' })
  await field.fill(code === '000000' ? '111111' : '000000')
  await page.getByRole('button', { name: 'Entra', exact: true }).click()
  await expect(page.locator('[data-slot="field-error"]')).toContainText('Il codice non è corretto')
  await shot('wrong')
  await field.fill(code)
  await page.getByRole('button', { name: 'Entra', exact: true }).click()
  await page.getByRole('link', { name: 'Non ora' }).click()
  await expect(page).toHaveURL(/\/orders$/)
  await shot('in')
  JS
  ```

 After the code the shop offers a passkey, then goes on to the orders.

## Gotchas

- A new code takes the place of the one before, also when someone else asks for one for the same account: for parallel runs register an account each.
- Passkeys need a virtual authenticator: `addAuthenticator` in `e2e/access.spec.ts` shows how.
- Passkeys belong to `localhost`: `127.0.0.1` is another address and they do not work there.
