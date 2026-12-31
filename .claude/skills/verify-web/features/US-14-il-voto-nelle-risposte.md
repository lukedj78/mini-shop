# US-14 — Come visitatore, voglio che l'assistente tenga conto delle recensioni, così scelgo anche in base a chi ha già stampato.

The assistant says the average vote and the number of reviews of a project, and names the best rated one. It never says what people wrote, nor who they are.

## Sub-features

- `us-14-vote` the vote in the answer and in the card, as in the catalogue
- `us-14-best` the best rated is the first of `Voto più alto`
- `us-14-none` with no reviews it says so, and names none

## How to get to it (user POV)

- A5 Assistente — `Assistente` in the header of every page (visitor)

## Driving it with `drive.mjs`

Preconditions:

- a new shop: nobody has reviewed anything, and Ada bought `razzo-da-scrivania`

- **Before and after the first review.** Run:

  ```bash
  node .claude/skills/verify-web/scripts/drive.mjs us-14 <<'JS'
  const panel = page.getByRole('dialog', { name: 'Assistente' })
  const ask = async (question) => {
    await panel.getByLabel('La tua domanda').fill(question)
    await panel.getByRole('button', { name: 'Invia' }).click()
  }
  await signIn()
  await page.goto('/projects/razzo-da-scrivania')
  await page.getByRole('button', { name: 'Assistente' }).click()
  await ask('Qual è il più apprezzato?')
  await expect(panel.getByText('Nessun progetto ha ancora recensioni')).toBeVisible()
  await panel.getByRole('button', { name: 'Chiudi' }).click()
  await page.getByRole('radio', { name: '4 stelle' }).click()
  await page.getByLabel('Commento, se vuoi').fill('Parole private del test')
  await page.getByRole('button', { name: 'Pubblica' }).click()
  await expect(page.getByRole('link', { name: 'Voto medio 4 · 1 recensione di Razzo da scrivania' })).toBeVisible()
  await page.getByRole('button', { name: 'Assistente' }).click()
  await ask('Qual è il più apprezzato?')
  await expect(panel.getByText('Il più apprezzato è Razzo da scrivania')).toContainText(': 4 su 5, con 1 recensione.')
  await expect(panel).not.toContainText('Parole private')
  await shot('best')
  rows('select product_id, stars from reviews')
  JS
  ```

## Gotchas

- The answers are fixed, in `agent/lib/program.ts`: another way to ask for the best rated may get a greeting.
