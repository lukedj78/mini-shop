# US-21 — Come visitatore, voglio chiedere all'assistente progetti simili a uno, così trovo un'alternativa parlando

Asked for something like a project, the assistant names up to three, the most similar first, with the card of each. It never says what other people bought.

## Sub-features

- `us-21-like` the names and the cards
- `us-21-time` only those that print in the time asked for, or that there are none
- `us-21-which` no project named: it asks which

## How to get to it (user POV)

- The assistant's panel, from `Assistente` in the header of every page

## Driving it with `drive.mjs`

Preconditions:

- as in `US-8`

- **Ask for something similar.** Run, and once more with `--phone`:

  ```bash
  node .claude/skills/verify-web/scripts/drive.mjs us-21 <<'JS'
  const panel = page.getByRole('dialog', { name: 'Assistente' })
  const ask = async (question) => {
    await page.getByLabel('La tua domanda').fill(question)
    await page.getByRole('button', { name: 'Invia' }).click()
  }
  await page.goto('/')
  await page.getByRole('button', { name: 'Assistente' }).click()
  await ask('Hai qualcosa di simile al Vaso a spirale?')
  await expect(panel.getByRole('link', { name: /di stampa/ })).toHaveText([/^Paralume a coste/, /^Razzo da scrivania/, /^Portapenne esagonale/])
  await expect(panel.getByText('io posso solo consigliare')).toBeVisible()
  await shot('three')
  await ask('Una alternativa al vaso in meno di un’ora?')
  await expect(panel.getByText('Nessun progetto simile si stampa in 1 ora o meno.')).toBeVisible()
  await ask('Fammi vedere progetti simili')
  await expect(panel.getByText('A quale progetto deve somigliare?')).toBeVisible()
  await shot('which')
  JS
  ```

## Gotchas

- What is similar comes from `similarTo` in `lib/shop/related.ts`, the same as the project's page. The page hides what is already in «Chi ha comprato questo ha comprato anche», the assistant does not: `e2e/similar.spec.ts`.
