Sprint 3 · P3 · Epic «Dopo la prima versione» · US-17. Rischio basso: nessun dato nuovo.

**Cosa fare:** mandare un progetto a qualcuno senza copiare l'indirizzo a mano.
Riferimento: [tasks.md](https://github.com/lukedj78/mini-shop/blob/5902463701c68046f481fbd1ade71d29a90a5d72/.workflow/tasks.md#L181)

## Cosa è stato deciso

La funzione l'ha approvata chi mantiene il progetto il 30 dicembre 2026 (#217). Dove è scritto «scelto dagli agenti», vale con l'unione della PR dei requisiti:

- nella pagina di un progetto su un telefono o un tablet «Condividi» apre la condivisione del dispositivo. Su un computer, o dove la condivisione non c'è, copia l'indirizzo e lo dice. Se nemmeno la copia riesce, mostra l'indirizzo da copiare a mano. Chi chiude la condivisione senza inviare non vede errori. (Scelto dagli agenti.) ([PRD.md](https://github.com/lukedj78/mini-shop/blob/5902463701c68046f481fbd1ade71d29a90a5d72/.workflow/PRD.md#L150))
- l'indirizzo condiviso è quello del progetto nella lingua della pagina, senza altro. ([PRD.md](https://github.com/lukedj78/mini-shop/blob/5902463701c68046f481fbd1ade71d29a90a5d72/.workflow/PRD.md#L151))
- chi riceve il collegamento vede in anteprima il disegno, il nome e il prezzo. (Scelto dagli agenti.) ([PRD.md](https://github.com/lukedj78/mini-shop/blob/5902463701c68046f481fbd1ade71d29a90a5d72/.workflow/PRD.md#L152))
- le condivisioni non si contano, come dicono i Non-goals. ([PRD.md](https://github.com/lukedj78/mini-shop/blob/5902463701c68046f481fbd1ade71d29a90a5d72/.workflow/PRD.md#L153))

## Criteri di accettazione

- [ ] Su un telefono o un tablet «Condividi» apre la condivisione con nome e indirizzo del progetto; chiuderla senza inviare non mostra errori
- [ ] Su un computer, e dove la condivisione non c'è, copia l'indirizzo e lo dice, anche a chi usa un lettore di schermo
- [ ] Se la copia non riesce, l'indirizzo si legge e si può copiare a mano
- [ ] L'indirizzo è quello del progetto nella lingua della pagina, senza parametri
- [ ] L'anteprima del collegamento ha disegno, nome e prezzo, in italiano e in inglese
- [ ] Nessuna condivisione viene contata o registrata
- [ ] Funziona da tastiera, a testo doppio e su telefono

## File probabilmente coinvolti

`app/[locale]/(shop)/projects/[id]/page.tsx`, `app/[locale]/(shop)/projects/[id]/_components/`, `app/[locale]/(shop)/projects/[id]/opengraph-image.tsx`, `messages/it.json`, `messages/en.json`

## Dipendenze

Prima: la PR con i requisiti di US-17. Nessuna.

## Schermate coinvolte

A7 Pagina di un progetto, su computer e telefono: [cartella](https://github.com/lukedj78/mini-shop/tree/5902463701c68046f481fbd1ade71d29a90a5d72/docs/wireframes/png).

![A7-related-desktop](https://raw.githubusercontent.com/lukedj78/mini-shop/5902463701c68046f481fbd1ade71d29a90a5d72/docs/wireframes/png/A7-related-desktop.png)

## Fatto per la verifica

- [ ] Criteri verificati e test verdi in CI
- [ ] Revisione indipendente del diff
- [ ] Testi in italiano e in inglese

Stima: 4 h, 2 punti. Fonti: PRD.md, tasks.md e screen-inventory.md.
