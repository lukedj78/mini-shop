# US-8 — Come visitatore, voglio chiedere consiglio a un assistente, così trovo il progetto adatto.

Anyone can ask the assistant for advice. It recommends a project of the catalogue, with a card that leads to it, and changes nothing in the shop.

## Sub-features

- `us-8-a5-error` error state of A5 Assistente
- `us-8-advice` a recommendation
- `us-8-buy` asked to buy, it says where to do it
- `us-8-silent` it says when it does not answer

## How to get to it (user POV)

- A5 Assistente — `/` (visitor)

## Driving it with `drive.mjs`

Preconditions:

- none beyond the baseline

- **Ask, then ask to buy.** Run:

  ```bash
  node .claude/skills/verify-web/scripts/drive.mjs us-8 <<'JS'
  await page.goto('/')
  await page.getByRole('button', { name: 'Assistente' }).click()
  const panel = page.getByRole('dialog', { name: 'Assistente' })
  const ask = async (question) => {
    await panel.getByLabel('La tua domanda').fill(question)
    await panel.getByRole('button', { name: 'Invia' }).click()
  }
  await ask('Cerco qualcosa da stampare in meno di un’ora, per un bambino.')
  await expect(panel.getByText('Ti consiglio Trottola')).toBeVisible()
  await ask('Comprala tu')
  await expect(panel.getByText('non compro e non cambio il carrello')).toBeVisible()
  await shot('advice')
  rows('select count(*) as lines from cart_lines')
  JS
  ```

 No line in any cart: it only recommended.

## Gotchas

- The answers are fixed, in `agent/lib/program.ts`: a question it does not know gets a greeting, which is not a fault of the page.
- The first question after a launch is slow, because the assistant's process compiles.
- To see it silent, `page.route('**/eve/v1/**', () => {})` and wait 20 seconds.
