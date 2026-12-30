Sprint 2 · P3 · Epic «Dopo la prima versione» · US-13. Rischio medio: legge gli ordini di una persona e scrive nel suo carrello.

**Cosa fare:** rimettere nel carrello con un gesto i progetti di un ordine già fatto, ai prezzi di oggi.
Riferimento: [tasks.md](https://github.com/lukedj78/mini-shop/blob/e922f1b7896516242b98f5b0e6993df1b521462f/.workflow/tasks.md#L141)

## Cosa è stato deciso

L'idea l'ha approvata chi mantiene il progetto il 30 dicembre 2026 (#196). Dove è scritto «scelto dagli agenti», vale con l'unione della PR dei requisiti:

- nel dettaglio di un ordine «Ricompra» mette nel carrello tutti i suoi progetti ancora in vendita, con le stesse copie, e apre il carrello. Le copie si sommano a quelle già presenti. ([PRD.md](https://github.com/lukedj78/mini-shop/blob/e922f1b7896516242b98f5b0e6993df1b521462f/.workflow/PRD.md#L123))
- valgono i prezzi di oggi, non quelli dell'ordine. Il codice sconto dell'ordine non torna; quello già nel carrello resta. (Il codice: scelto dagli agenti.) ([PRD.md](https://github.com/lukedj78/mini-shop/blob/e922f1b7896516242b98f5b0e6993df1b521462f/.workflow/PRD.md#L124))
- nel carrello un avviso dice da quale ordine arrivano i progetti e nomina quelli non più in vendita, che non sono stati aggiunti. ([PRD.md](https://github.com/lukedj78/mini-shop/blob/e922f1b7896516242b98f5b0e6993df1b521462f/.workflow/PRD.md#L125))
- un progetto non supera le 99 copie: si ferma lì e l'avviso lo nomina. (Scelto dagli agenti: è il limite che il carrello ha già.) ([PRD.md](https://github.com/lukedj78/mini-shop/blob/e922f1b7896516242b98f5b0e6993df1b521462f/.workflow/PRD.md#L126))
- se nessun progetto dell'ordine è ancora in vendita, al posto del pulsante una frase lo spiega. (Scelto dagli agenti.) ([PRD.md](https://github.com/lukedj78/mini-shop/blob/e922f1b7896516242b98f5b0e6993df1b521462f/.workflow/PRD.md#L127))
- si ricompra solo un ordine proprio; quello di un'altra persona risulta inesistente. «Ricompra» non paga niente: si passa sempre dal carrello e dal pagamento. ([PRD.md](https://github.com/lukedj78/mini-shop/blob/e922f1b7896516242b98f5b0e6993df1b521462f/.workflow/PRD.md#L128))

## Criteri di accettazione

- [ ] «Ricompra» nel dettaglio di un ordine mette nel carrello i progetti ancora in vendita, con le stesse copie, e apre il carrello
- [ ] Le copie si sommano a quelle già nel carrello; oltre 99 il progetto si ferma a 99 e l'avviso lo nomina
- [ ] I prezzi sono quelli di oggi, anche se nell'ordine erano diversi
- [ ] Il codice sconto dell'ordine non torna; quello già nel carrello resta
- [ ] L'avviso nel carrello dice il numero dell'ordine e nomina i progetti non più in vendita
- [ ] Se nessun progetto è in vendita, al posto del pulsante c'è una frase che lo spiega
- [ ] L'ordine di un'altra persona risulta inesistente, anche chiamando l'azione a mano; chi non è entrato è invitato a entrare
- [ ] L'avviso si sente anche con un lettore di schermo

## File probabilmente coinvolti

`app/[locale]/(shop)/orders/[number]/page.tsx`, `app/[locale]/(shop)/cart/page.tsx`, `lib/shop/cart.ts`, `lib/server/cart.ts`, `messages/it.json`, `messages/en.json`

## Dipendenze

Prima: la PR con i requisiti di US-13. Nessuna tra le tre dello sprint.

## Schermate coinvolte

A2 Carrello, C3 Dettaglio dell'ordine, su computer e telefono: [cartella](https://github.com/lukedj78/mini-shop/tree/e922f1b7896516242b98f5b0e6993df1b521462f/docs/wireframes/png).

![C3-desktop](https://raw.githubusercontent.com/lukedj78/mini-shop/e922f1b7896516242b98f5b0e6993df1b521462f/docs/wireframes/png/C3-desktop.png)
![A2-again-desktop](https://raw.githubusercontent.com/lukedj78/mini-shop/e922f1b7896516242b98f5b0e6993df1b521462f/docs/wireframes/png/A2-again-desktop.png)

## Fatto per la verifica

- [ ] Criteri verificati e test verdi in CI
- [ ] Revisione indipendente del diff
- [ ] Testi in italiano e in inglese

Stima: 5 h, 3 punti. Fonti: PRD.md, tasks.md e screen-inventory.md.
