Sprint 2 · P3 · Epic «Dopo la prima versione» · US-15. Rischio medio: sostituisce la pagina delle recensioni, e i suoi indirizzi devono continuare a funzionare.

**Cosa fare:** dare a ogni progetto un indirizzo suo, con tutto quello che serve per sceglierlo, recensioni comprese.
Riferimento: [tasks.md](https://github.com/lukedj78/mini-shop/blob/e922f1b7896516242b98f5b0e6993df1b521462f/.workflow/tasks.md#L161)

## Cosa è stato deciso

L'idea l'ha approvata chi mantiene il progetto il 30 dicembre 2026 (#196). Dove è scritto «scelto dagli agenti», vale con l'unione della PR dei requisiti:

- ogni progetto in vendita ha un indirizzo suo, che si apre senza entrare. La pagina mostra disegno, nome, descrizione, tempo di stampa, prezzo di una copia, il cuore dei preferiti, il pulsante per il carrello e le recensioni. ([PRD.md](https://github.com/lukedj78/mini-shop/blob/e922f1b7896516242b98f5b0e6993df1b521462f/.workflow/PRD.md#L138))
- prende il posto della pagina delle recensioni. Tutte le regole di US-11 restano, e i vecchi indirizzi delle recensioni portano alla pagina nuova. ([PRD.md](https://github.com/lukedj78/mini-shop/blob/e922f1b7896516242b98f5b0e6993df1b521462f/.workflow/PRD.md#L139))
- si apre dal disegno e dal nome nel catalogo, nella ricerca e nei preferiti, e dalla scheda che mostra l'assistente. Il voto medio e i collegamenti dell'ordine la aprono alle recensioni. (I punti da cui si apre: scelto dagli agenti.) ([PRD.md](https://github.com/lukedj78/mini-shop/blob/e922f1b7896516242b98f5b0e6993df1b521462f/.workflow/PRD.md#L140))
- il pulsante aggiunge una copia, con gli stessi avvisi del catalogo. Da «Aggiungi» si resta sulla pagina. (Scelto dagli agenti.) ([PRD.md](https://github.com/lukedj78/mini-shop/blob/e922f1b7896516242b98f5b0e6993df1b521462f/.workflow/PRD.md#L141))
- un progetto non più in vendita, o che non esiste, mostra «Pagina non trovata», come oggi. ([PRD.md](https://github.com/lukedj78/mini-shop/blob/e922f1b7896516242b98f5b0e6993df1b521462f/.workflow/PRD.md#L142))
- non ci sono dati nuovi: materiale, misure e difficoltà restano fuori. ([PRD.md](https://github.com/lukedj78/mini-shop/blob/e922f1b7896516242b98f5b0e6993df1b521462f/.workflow/PRD.md#L143))

## Criteri di accettazione

- [ ] Ogni progetto in vendita ha una pagina che si apre senza entrare, con disegno, nome, descrizione, tempo di stampa, prezzo, cuore, pulsante e recensioni
- [ ] Recensire, modificare ed eliminare funzionano come prima, con le stesse regole
- [ ] I vecchi indirizzi delle recensioni portano alla pagina nuova, anche dopo l'accesso
- [ ] Si apre dal disegno e dal nome in catalogo, ricerca e preferiti, e dalla scheda dell'assistente
- [ ] Il voto medio e i collegamenti dell'ordine la aprono alle recensioni
- [ ] «Aggiungi» mette una copia nel carrello e lascia sulla pagina, con gli avvisi del catalogo
- [ ] Un progetto non in vendita o inesistente mostra «Pagina non trovata»
- [ ] Il titolo della scheda del browser è il nome del progetto
- [ ] Funziona da tastiera, a testo doppio e su telefono

## File probabilmente coinvolti

`app/[locale]/(shop)/projects/[id]/`, `app/[locale]/(shop)/_components/project-grid.tsx`, `app/[locale]/(shop)/orders/[number]/page.tsx`, `components/assistant/answer.tsx`, `lib/shop/plain.ts`, `lib/auth/destination.ts`, `messages/it.json`, `messages/en.json`

## Dipendenze

Prima: la PR con i requisiti di US-15. Nessuna.

## Schermate coinvolte

A7 Pagina di un progetto, C3 Dettaglio dell'ordine, A5 Assistente, su computer e telefono: [cartella](https://github.com/lukedj78/mini-shop/tree/e922f1b7896516242b98f5b0e6993df1b521462f/docs/wireframes/png).

![A7-visitor-desktop](https://raw.githubusercontent.com/lukedj78/mini-shop/e922f1b7896516242b98f5b0e6993df1b521462f/docs/wireframes/png/A7-visitor-desktop.png)

## Fatto per la verifica

- [ ] Criteri verificati e test verdi in CI
- [ ] Revisione indipendente del diff
- [ ] Testi in italiano e in inglese

Stima: 12 h, 5 punti. Fonti: PRD.md, tasks.md e screen-inventory.md.
