Sprint 3 · P3 · Epic «Dopo la prima versione» · US-16. Rischio basso: cambia quello che il catalogo mostra, non i dati.

**Cosa fare:** trovare nel catalogo che cosa si può stampare nel tempo che si ha.
Riferimento: [tasks.md](https://github.com/lukedj78/mini-shop/blob/5902463701c68046f481fbd1ade71d29a90a5d72/.workflow/tasks.md#L171)

## Cosa è stato deciso

La funzione l'ha approvata chi mantiene il progetto il 30 dicembre 2026 (#217). Dove è scritto «scelto dagli agenti», vale con l'unione della PR dei requisiti:

- sopra i progetti, accanto a «Ordina per», c'è «Tempo di stampa» con «Tutti», «Fino a 1 ora», «Fino a 3 ore» e «Più di 3 ore». «Fino a 3 ore» comprende anche i progetti da meno di un'ora; un progetto da 3 ore esatte sta in «Fino a 3 ore». (Le fasce: scelto dagli agenti.) ([PRD.md](https://github.com/lukedj78/mini-shop/blob/5902463701c68046f481fbd1ade71d29a90a5d72/.workflow/PRD.md#L146))
- il filtro si somma alla ricerca e all'ordine, e resta quando cambio uno di questi, cambio lingua, ricarico o condivido l'indirizzo. Il negozio non lo ricorda alla visita dopo. Un indirizzo con una fascia che non esiste mostra tutti i progetti. (Scelto dagli agenti.) ([PRD.md](https://github.com/lukedj78/mini-shop/blob/5902463701c68046f481fbd1ade71d29a90a5d72/.workflow/PRD.md#L147))
- il titolo del catalogo, e nella ricerca la frase sotto il campo, dicono quanti progetti si vedono. Se non ce n'è nessuno, una frase lo dice e un collegamento toglie il filtro. ([PRD.md](https://github.com/lukedj78/mini-shop/blob/5902463701c68046f481fbd1ade71d29a90a5d72/.workflow/PRD.md#L148))

## Criteri di accettazione

- [ ] Sopra i progetti ci sono «Tutti», «Fino a 1 ora», «Fino a 3 ore» e «Più di 3 ore», anche nella ricerca
- [ ] 60 minuti esatti stanno in «Fino a 1 ora», 180 in «Fino a 3 ore» e non in «Più di 3 ore»
- [ ] Filtro, ricerca e ordine valgono insieme: cambiarne uno non toglie gli altri
- [ ] La scelta sta nell'indirizzo e resta ricaricando e cambiando lingua; una fascia che non esiste mostra tutti
- [ ] Il titolo del catalogo, e nella ricerca la frase sotto il campo, dicono quanti progetti si vedono
- [ ] Senza risultati una frase lo dice e un collegamento toglie il filtro, lasciando la ricerca
- [ ] Funziona da tastiera, a testo doppio e su telefono

## File probabilmente coinvolti

`lib/shop/catalogue.ts`, `app/[locale]/(shop)/page.tsx`, `app/[locale]/(shop)/_components/catalogue.tsx`, `app/[locale]/(shop)/_components/search-results.tsx`, `app/[locale]/(shop)/_components/search-form.tsx`, `app/[locale]/(shop)/_components/sort-links.tsx`, `messages/it.json`, `messages/en.json`

## Dipendenze

Prima: la PR con i requisiti di US-16. Nessuna.

## Schermate coinvolte

A1 Catalogo e A4 Ricerca, su computer e telefono: [cartella](https://github.com/lukedj78/mini-shop/tree/5902463701c68046f481fbd1ade71d29a90a5d72/docs/wireframes/png).

![A1-time-desktop](https://raw.githubusercontent.com/lukedj78/mini-shop/5902463701c68046f481fbd1ade71d29a90a5d72/docs/wireframes/png/A1-time-desktop.png)

## Fatto per la verifica

- [ ] Criteri verificati e test verdi in CI
- [ ] Revisione indipendente del diff
- [ ] Testi in italiano e in inglese

Stima: 4 h, 2 punti. Fonti: PRD.md, tasks.md e screen-inventory.md.
