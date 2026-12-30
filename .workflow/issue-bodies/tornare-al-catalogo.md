Sprint 4 · P3 · Epic «Dopo la prima versione» · US-20. Rischio basso: cambia solo dove porta un collegamento.

**Cosa fare:** ritrovare il catalogo com'era quando si torna da un progetto.
Riferimento: [tasks.md](https://github.com/lukedj78/mini-shop/blob/2de35b6ae89b1235736fd5e013c9b5dc5137cef2/.workflow/tasks.md#L213)

## Cosa è stato deciso

La funzione l'ha approvata chi mantiene il progetto il 30 dicembre 2026 (#217). Dove è scritto «scelto dagli agenti», vale con l'unione della PR dei requisiti:

- «Torna al catalogo», nella pagina di un progetto, riporta a filtro, ricerca e ordine dell'ultimo catalogo visto in quella scheda del browser, vicino al progetto quando è nell'elenco. ([PRD.md](https://github.com/lukedj78/mini-shop/blob/2de35b6ae89b1235736fd5e013c9b5dc5137cef2/.workflow/PRD.md#L164))
- vale anche dopo essere passati da un progetto a un altro, e dopo aver cambiato lingua o ricaricato la pagina. (Scelto dagli agenti.) ([PRD.md](https://github.com/lukedj78/mini-shop/blob/2de35b6ae89b1235736fd5e013c9b5dc5137cef2/.workflow/PRD.md#L165))
- chi non ha ancora visto il catalogo in quella scheda, per esempio perché arriva da un collegamento condiviso, torna al catalogo intero. Lo stesso dove il browser non lascia ricordare niente. (Scelto dagli agenti.) ([PRD.md](https://github.com/lukedj78/mini-shop/blob/2de35b6ae89b1235736fd5e013c9b5dc5137cef2/.workflow/PRD.md#L166))
- l'indirizzo del progetto resta senza altro, come dice US-17, e il negozio non ricorda la scelta alla visita dopo, come dice US-16. ([PRD.md](https://github.com/lukedj78/mini-shop/blob/2de35b6ae89b1235736fd5e013c9b5dc5137cef2/.workflow/PRD.md#L167))

## Criteri di accettazione

- [ ] Con filtro, ricerca e ordine scelti, aprire un progetto e premere «Torna al catalogo» riporta allo stesso elenco, vicino al progetto
- [ ] Vale dopo essere passati da un progetto a un altro, dopo un cambio di lingua e dopo aver ricaricato la pagina
- [ ] Chi arriva da un collegamento condiviso torna al catalogo intero
- [ ] Chi torna al catalogo intero e apre un progetto ritrova il catalogo intero, non una scelta più vecchia
- [ ] L'indirizzo del progetto non cambia, e in una scheda nuova aperta da zero non resta niente
- [ ] Se il browser non lascia ricordare niente, il collegamento porta al catalogo intero
- [ ] Funziona da tastiera, a testo doppio e su telefono

## File probabilmente coinvolti

`app/[locale]/(shop)/page.tsx`, `app/[locale]/(shop)/_components/`, `app/[locale]/(shop)/projects/[id]/page.tsx`, `app/[locale]/(shop)/projects/[id]/_components/`

## Dipendenze

Prima: la PR con i requisiti di US-20. Nessuna.

## Schermate coinvolte

A7 Pagina di un progetto, A1 Catalogo e A4 Ricerca, su computer e telefono: [cartella](https://github.com/lukedj78/mini-shop/tree/2de35b6ae89b1235736fd5e013c9b5dc5137cef2/docs/wireframes/png). L'aspetto non cambia.

## Fatto per la verifica

- [ ] Criteri verificati e test verdi in CI
- [ ] Revisione indipendente del diff
- [ ] Testi in italiano e in inglese

Stima: 2 h, 1 punto. Fonti: PRD.md, tasks.md e screen-inventory.md.
