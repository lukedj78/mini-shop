Sprint 5 · P3 · Epic «Dopo la prima versione» · US-22. Rischio medio: mostra un dato degli ordini, che deve essere solo della persona entrata.

**Cosa fare:** dire a chi guarda un progetto che l'ha già comprato, con il collegamento all'ordine.
Riferimento: [tasks.md](https://github.com/lukedj78/mini-shop/blob/742517948566d21e62bf1ea1dcccfe9bd994a449/.workflow/tasks.md#L233)

## Cosa è stato deciso

La funzione l'ha approvata chi mantiene il progetto il 30 dicembre 2026 (#249). Dove è scritto «scelto dagli agenti», vale con l'unione della PR dei requisiti:

- nella pagina di un progetto, vicino al pulsante per il carrello, chi è entrato e l'ha comprato legge «L'hai già comprato», con il collegamento all'ordine da cui scaricare i file. ([PRD.md](https://github.com/lukedj78/mini-shop/blob/742517948566d21e62bf1ea1dcccfe9bd994a449/.workflow/PRD.md#L175))
- si può ricomprare lo stesso, perché si paga per copia: pulsante e prezzo non cambiano. ([PRD.md](https://github.com/lukedj78/mini-shop/blob/742517948566d21e62bf1ea1dcccfe9bd994a449/.workflow/PRD.md#L176))
- con più ordini il collegamento porta al più recente. (Scelto dagli agenti.) ([PRD.md](https://github.com/lukedj78/mini-shop/blob/742517948566d21e62bf1ea1dcccfe9bd994a449/.workflow/PRD.md#L177))
- chi non è entrato, o non l'ha comprato, non vede niente. Conta solo quello che ha comprato quella persona. ([PRD.md](https://github.com/lukedj78/mini-shop/blob/742517948566d21e62bf1ea1dcccfe9bd994a449/.workflow/PRD.md#L178))
- vale solo nella pagina del progetto; catalogo, ricerca, preferiti e assistente non cambiano. (Scelto dagli agenti.) ([PRD.md](https://github.com/lukedj78/mini-shop/blob/742517948566d21e62bf1ea1dcccfe9bd994a449/.workflow/PRD.md#L179))

## Criteri di accettazione

- [ ] Entrati come Ada, la pagina del Razzo da scrivania, già comprato, dice «L'hai già comprato» vicino al pulsante, e il collegamento apre l'ordine da cui scaricare i file
- [ ] Con più ordini dello stesso progetto apre il più recente
- [ ] «Aggiungi» funziona come prima e il prezzo non cambia
- [ ] Chi non è entrato, o è entrato e non l'ha comprato, non vede niente; dopo «Esci» la scritta non c'è più
- [ ] L'acquisto di un'altra persona non fa comparire niente: Ada sul Vaso a spirale, che ha comprato Grace
- [ ] Si legge e si preme da tastiera, a testo doppio e su telefono; un lettore di schermo capisce dove porta il collegamento

## File probabilmente coinvolti

`app/[locale]/(shop)/projects/[id]/page.tsx`, `lib/shop/orders.ts`, `lib/queries/orders.ts`, `messages/it.json`, `messages/en.json`, `e2e/`

## Dipendenze

Prima: la PR con i requisiti di US-22. Nessuna.

## Schermate coinvolte

A7 Pagina di un progetto, su computer e telefono: [cartella](https://github.com/lukedj78/mini-shop/tree/742517948566d21e62bf1ea1dcccfe9bd994a449/docs/wireframes/png). Una riga in più sotto il pulsante, con gli elementi che ci sono già.

## Fatto per la verifica

- [ ] Criteri verificati e test verdi in CI
- [ ] Revisione indipendente del diff
- [ ] Testi in italiano e in inglese

Stima: 3 h, 2 punti. Fonti: PRD.md, tasks.md e screen-inventory.md.
