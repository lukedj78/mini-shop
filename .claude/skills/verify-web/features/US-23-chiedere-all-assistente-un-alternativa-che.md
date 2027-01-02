# US-23 — Come visitatore, voglio chiedere all'assistente un'alternativa che costa meno, così trovo un progetto simile per la spesa che ho in mente.

Asked for something like a project but cheaper, or under a price, the assistant names only the similar ones that cost less, or says that there are none. A number without a unit can be a price or a time: it asks which.

## Sub-features

- `us-23-cheaper` cheaper than the project named
- `us-23-price` under a price, and none under a lower one
- `us-23-unit` «sotto i 3»: euros or hours, and it goes on with the reply

## How to get to it (user POV)

- The assistant's panel, from `Assistente` in the header of every page

## Driving it with `drive.mjs`

Preconditions:

- as in `US-8`

- **Ask in the four ways.** Run, and once more on another new shop with `--phone`:

  ```bash
  node .claude/skills/verify-web/scripts/drive.mjs us-23 <<'JS'
  const panel = page.getByRole('dialog', { name: 'Assistente' })
  const cards = panel.getByRole('link', { name: /di stampa/ })
  const ask = async (question) => {
    await page.getByLabel('La tua domanda').fill(question)
    await page.getByRole('button', { name: 'Invia' }).click()
  }
  await page.goto('/')
  await page.getByRole('button', { name: 'Assistente' }).click()
  await ask('Hai qualcosa di simile al Vaso a spirale, ma più economico?')
  await expect(cards).toHaveText([/^Razzo da scrivania/, /^Portapenne esagonale/])
  await shot('cheaper')
  await ask('Qualcosa di simile al vaso, sotto i 3 euro?')
  await expect(cards).toHaveCount(4)
  await expect(panel.getByText('I più simili entro quel prezzo sono Razzo da scrivania e Portapenne esagonale.')).toBeVisible()
  await ask('Qualcosa di simile al vaso, sotto i 10 centesimi?')
  await expect(panel.getByText(/^Nessun progetto simile costa /)).toBeVisible()
  await ask('Qualcosa di simile al vaso, sotto i 3?')
  await expect(panel.getByText('Intendi 3 euro o 3 ore di stampa?')).toBeVisible()
  await ask('euro')
  await expect(cards).toHaveCount(6)
  await shot('unit')
  rows('select id, price_cents from products order by price_cents')
  JS
  ```

## Gotchas

- The prices are those of one copy in the catalogue, without discounts. The questions it understands, and those it does not, are in `tests/program.test.ts`.
