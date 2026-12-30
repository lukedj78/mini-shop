Sprint 3 · P3 · Epic «Dopo la prima versione» · US-19. Rischio medio: aggiunge un dato ai progetti, che deve arrivare anche nei negozi già aperti.

**Cosa fare:** suggerire un'alternativa anche quando gli ordini sono pochi.
Riferimento: [tasks.md](https://github.com/lukedj78/mini-shop/blob/5902463701c68046f481fbd1ade71d29a90a5d72/.workflow/tasks.md#L201)

## Cosa è stato deciso

La funzione l'ha approvata chi mantiene il progetto il 30 dicembre 2026 (#217). Dove è scritto «scelto dagli agenti», vale con l'unione della PR dei requisiti:

- ogni progetto ha una o più etichette: casa, scrivania, decorazione, gioco, meccanica. Le etichette degli otto progetti di oggi sono: Vaso a spirale e Paralume a coste, casa e decorazione; Portapenne esagonale, casa e scrivania; Razzo da scrivania, scrivania, decorazione e gioco; Torre degli scacchi e Trottola, gioco; Ingranaggio a sedici denti e Manopola zigrinata, meccanica. (L'elenco e l'assegnazione: scelto dagli agenti.) ([PRD.md](https://github.com/lukedj78/mini-shop/blob/5902463701c68046f481fbd1ade71d29a90a5d72/.workflow/PRD.md#L159))
- in fondo alla pagina di un progetto «Progetti simili» ne mostra fino a tre con almeno un'etichetta in comune. Prima chi ha più etichette in comune; a pari numero chi è più vicino per tempo di stampa e prezzo, che contano uguale e si misurano in proporzione (il doppio del tempo pesa come il doppio del prezzo); poi l'ordine della vetrina. (Come si misura: scelto dagli agenti.) Senza nessuno simile il riquadro non c'è. ([PRD.md](https://github.com/lukedj78/mini-shop/blob/5902463701c68046f481fbd1ade71d29a90a5d72/.workflow/PRD.md#L160))
- un progetto che è già in «Chi ha comprato questo ha comprato anche» non si ripete qui. Le etichette non si vedono nella pagina. (Scelto dagli agenti.) ([PRD.md](https://github.com/lukedj78/mini-shop/blob/5902463701c68046f481fbd1ade71d29a90a5d72/.workflow/PRD.md#L161))
- la somiglianza si calcola in un punto solo del codice, così si può sostituire senza toccare la pagina. ([PRD.md](https://github.com/lukedj78/mini-shop/blob/5902463701c68046f481fbd1ade71d29a90a5d72/.workflow/PRD.md#L162))

## Criteri di accettazione

- [ ] Ogni progetto ha le etichette scritte nei requisiti; un negozio già aperto le riceve all'avvio senza perdere ordini, carrelli e recensioni
- [ ] Compaiono al massimo tre progetti, tutti con almeno un'etichetta in comune
- [ ] Prima chi ha più etichette in comune, poi chi è più vicino in proporzione per tempo e prezzo, poi l'ordine della vetrina
- [ ] Un progetto già in «Chi ha comprato questo ha comprato anche» non si ripete
- [ ] Senza nessuno simile il riquadro non c'è
- [ ] Il calcolo sta in una funzione sola: la pagina riceve l'elenco già pronto
- [ ] Funziona da tastiera, a testo doppio e su telefono

## File probabilmente coinvolti

`lib/db/schema.ts`, `lib/db/migrations/`, `lib/db/seed.ts`, `lib/shop/related.ts`, `lib/shop/catalogue.ts`, `app/[locale]/(shop)/projects/[id]/page.tsx`, `messages/it.json`, `messages/en.json`

## Dipendenze

Prima: la PR con i requisiti di US-19. #226: stessa parte della pagina, e i suoi progetti non si ripetono qui.

## Schermate coinvolte

A7 Pagina di un progetto, su computer e telefono: [cartella](https://github.com/lukedj78/mini-shop/tree/5902463701c68046f481fbd1ade71d29a90a5d72/docs/wireframes/png).

![A7-related-desktop](https://raw.githubusercontent.com/lukedj78/mini-shop/5902463701c68046f481fbd1ade71d29a90a5d72/docs/wireframes/png/A7-related-desktop.png)

## Fatto per la verifica

- [ ] Criteri verificati e test verdi in CI
- [ ] Revisione indipendente del diff
- [ ] Testi in italiano e in inglese

Stima: 5 h, 3 punti. Fonti: PRD.md, tasks.md e screen-inventory.md.
