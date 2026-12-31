Sprint 3 · P3 · Epic «Dopo la prima versione» · US-18. Rischio medio: legge gli ordini di tutti, e la pagina non deve far capire chi ha comprato che cosa.

**Cosa fare:** suggerire, nella pagina di un progetto, quelli che le stesse persone hanno comprato.
Riferimento: [tasks.md](https://github.com/lukedj78/mini-shop/blob/5902463701c68046f481fbd1ade71d29a90a5d72/.workflow/tasks.md#L191)

## Cosa è stato deciso

La funzione l'ha approvata chi mantiene il progetto il 30 dicembre 2026 (#217). Dove è scritto «scelto dagli agenti», vale con l'unione della PR dei requisiti:

- nella pagina di un progetto, sotto le recensioni, «Chi ha comprato questo ha comprato anche» mostra fino a tre progetti in vendita, con disegno, nome e prezzo. Ognuno porta alla sua pagina. ([PRD.md](https://github.com/lukedj78/mini-shop/blob/5902463701c68046f481fbd1ade71d29a90a5d72/.workflow/PRD.md#L155))
- un progetto compare solo se almeno tre persone diverse hanno comprato tutti e due, anche in ordini separati. Prima viene quello comprato insieme da più persone; a pari numero vale l'ordine della vetrina. Se nessuno ci arriva, il riquadro non c'è. (Il numero tre: scelto dagli agenti. Serve anche a non far capire che cosa ha comprato una persona sola.) ([PRD.md](https://github.com/lukedj78/mini-shop/blob/5902463701c68046f481fbd1ade71d29a90a5d72/.workflow/PRD.md#L156))
- la pagina non dice quante persone, né chi. L'assistente e gli agenti esterni non ricevono questo dato. (Scelto dagli agenti.) ([PRD.md](https://github.com/lukedj78/mini-shop/blob/5902463701c68046f481fbd1ade71d29a90a5d72/.workflow/PRD.md#L157))

## Criteri di accettazione

- [ ] Un progetto compare solo se almeno tre persone diverse hanno comprato tutti e due, anche in ordini separati; con due non compare
- [ ] Tre ordini della stessa persona contano per uno
- [ ] Al massimo tre progetti, prima quello comprato insieme da più persone, poi l'ordine della vetrina
- [ ] Senza nessuno il riquadro e il suo titolo non ci sono
- [ ] Il progetto della pagina non compare tra i suggeriti
- [ ] La pagina, l'assistente e gli agenti esterni non dicono quante persone né chi
- [ ] Ogni scheda porta alla pagina del progetto, da tastiera, a testo doppio e su telefono

## File probabilmente coinvolti

`lib/shop/related.ts`, `lib/queries/shop.ts`, `app/[locale]/(shop)/projects/[id]/page.tsx`, `app/[locale]/(shop)/projects/[id]/_components/`, `messages/it.json`, `messages/en.json`

## Dipendenze

Prima: la PR con i requisiti di US-18. Nessuna.

## Schermate coinvolte

A7 Pagina di un progetto, su computer e telefono: [cartella](https://github.com/lukedj78/mini-shop/tree/5902463701c68046f481fbd1ade71d29a90a5d72/docs/wireframes/png).

![A7-related-desktop](https://raw.githubusercontent.com/lukedj78/mini-shop/5902463701c68046f481fbd1ade71d29a90a5d72/docs/wireframes/png/A7-related-desktop.png)

## Fatto per la verifica

- [ ] Criteri verificati e test verdi in CI
- [ ] Revisione indipendente del diff
- [ ] Testi in italiano e in inglese

Stima: 4 h, 2 punti. Fonti: PRD.md, tasks.md e screen-inventory.md.
