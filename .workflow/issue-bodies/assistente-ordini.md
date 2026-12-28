Sprint 1 — Prima versione · P1 · Epic «Chiedere all'assistente» · US-9. È il punto più delicato dell'assistente, perché qui legge dati di una persona.

**Cosa fare:** dare all'assistente uno strumento che legge gli ordini di chi è entrato, e legare ogni conversazione a chi l'ha iniziata.
Riferimento: [tasks.md](https://github.com/lukedj78/mini-shop/blob/c470bcda0a01d8484e7e57ae83d4014ca41a8f08/.workflow/tasks.md#L97)

## Cosa è stato deciso

- **Dati visibili** — solo gli ordini di chi è entrato; quello di un'altra persona risponde come un ordine che non esiste ([PRD.md#L54](https://github.com/lukedj78/mini-shop/blob/c470bcda0a01d8484e7e57ae83d4014ca41a8f08/.workflow/PRD.md#L54)).
- **Chi sta chiedendo** — lo stabilisce la sessione, mai il testo della conversazione ([PRD.md#L54](https://github.com/lukedj78/mini-shop/blob/c470bcda0a01d8484e7e57ae83d4014ca41a8f08/.workflow/PRD.md#L54)).
- **Risposte** — stato, contenuto e totale, con gli stessi importi della pagina dell'ordine ([PRD.md#L53](https://github.com/lukedj78/mini-shop/blob/c470bcda0a01d8484e7e57ae83d4014ca41a8f08/.workflow/PRD.md#L53)).
- **Chi non è entrato** — viene invitato a entrare e non riceve dati ([PRD.md#L55](https://github.com/lukedj78/mini-shop/blob/c470bcda0a01d8484e7e57ae83d4014ca41a8f08/.workflow/PRD.md#L55)).
- **Conversazioni** — le legge solo chi le ha iniziate; ripartono da zero quando si entra o si esce ([PRD.md#L56](https://github.com/lukedj78/mini-shop/blob/c470bcda0a01d8484e7e57ae83d4014ca41a8f08/.workflow/PRD.md#L56)).
- **Permessi** — solo lettura: l'assistente non compra e non cambia il carrello ([PRD.md#L64](https://github.com/lukedj78/mini-shop/blob/c470bcda0a01d8484e7e57ae83d4014ca41a8f08/.workflow/PRD.md#L64), [PRD.md#L93](https://github.com/lukedj78/mini-shop/blob/c470bcda0a01d8484e7e57ae83d4014ca41a8f08/.workflow/PRD.md#L93)).
- **Modello** — finto, con risposte fisse e nessuna chiave; strumento, sessione e database sono quelli veri ([PRD.md#L108](https://github.com/lukedj78/mini-shop/blob/c470bcda0a01d8484e7e57ae83d4014ca41a8f08/.workflow/PRD.md#L108)).

## Criteri di accettazione

- [ ] Chi è entrato chiede dell'ultimo ordine e riceve lo stesso totale della pagina dell'ordine
- [ ] Chiedendo per numero l'ordine di un'altra persona, la risposta è la stessa di un ordine inesistente
- [ ] Un messaggio che dichiara un'altra identità non cambia gli ordini visibili
- [ ] Chi non è entrato riceve l'invito a entrare e nessun dato
- [ ] Con l'indirizzo di una conversazione altrui non si leggono i messaggi

## File probabilmente coinvolti

`agent/tools/`, `agent/channels/eve.ts`, `lib/orders.ts`

## Dipendenze

Prima: «Mostrare gli ordini e scaricare i file comprati», «Aggiungere l'assistente che consiglia i progetti». Dopo: nessuna.

## Schermate coinvolte

A5 Assistente, area Negozio

## Fatto per la verifica

- [ ] Criteri verificati e test verdi in CI
- [ ] Eval di eve verde, con identità presa dalla sessione
- [ ] Revisione indipendente del diff
- [ ] Schermata approvata prima del codice
- [ ] Testi in italiano e in inglese
- [ ] Skill: `eve-agent`

Stima: 5 h, 2 punti. Fonti: PRD.md e tasks.md.
