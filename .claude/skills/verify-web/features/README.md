# Mini Shop verification map

The maintained source for proving Mini Shop's user-facing behaviour. Read this index before driving the app, then use the matching feature file as the recipe.

Screens, routes, roles and states come from `docs/wireframes/screen-inventory.md`. The inventory's routes are the design's: check each against the app before driving (on Archi Studio four had moved, `/sign-in` → `/it/login`), and write the real one in the feature file.

## Baseline preconditions

- The shop started by `launch.sh`: eight projects, the code `MINI15` (15%), the expired code `ESTATE20`, the demo accounts `ada@example.com` (order 1001) and `grace@example.com` (order 1002). All of it is in `lib/db/seed.ts`. Every `drive.mjs` run is a new visitor with an empty cart.

## Driving conventions

- Start every recipe from the baseline state unless its preconditions say otherwise.
- Prefer ARIA roles and accessible names over CSS selectors or DOM position.
- Treat every command as literal.
- Restore seeded data after a mutation; never remove proof artifacts.

## Proof and skip reporting

- Capture the user action and the resulting state, not only the final screen.
- A mutation is proven by a second, read-only view of the stored value.
- Report an unreachable path with the attempted entry point and the unmet precondition.
- Never report an entry point as verified through a different one.

## Features

- [US-1 — Come visitatore, voglio sfogliare il catalogo e riempire il carrello, così scelgo cosa comprare.](./US-1-sfogliare-il-catalogo-e-riempire-il.md)
- [US-2 — Come visitatore, voglio applicare un codice sconto, così pago meno.](./US-2-applicare-un-codice-sconto.md)
- [US-3 — Come cliente, voglio entrare con il mio account, così posso pagare e ritrovare i miei ordini.](./US-3-entrare-con-il-mio-account.md)
- [US-4 — Come cliente, voglio pagare il carrello, così completo l'acquisto.](./US-4-pagare-il-carrello.md)
- [US-5 — Come cliente, voglio vedere i miei ordini, così controllo cosa ho comprato e scarico i file.](./US-5-vedere-i-miei-ordini.md)
- [US-6 — Come visitatore, voglio cercare un progetto per nome, così lo trovo subito.](./US-6-cercare-un-progetto-per-nome.md)
- [US-7 — Come visitatore, voglio creare un account con dati inventati, così posso pagare senza usare quelli dimostrativi.](./US-7-creare-un-account-con-dati-inventati.md)
- [US-8 — Come visitatore, voglio chiedere consiglio a un assistente, così trovo il progetto adatto.](./US-8-chiedere-consiglio-a-un-assistente.md)
- [US-9 — Come cliente, voglio chiedere all'assistente dei miei ordini, così non devo cercarli.](./US-9-chiedere-all-assistente-dei-miei-ordini.md)
- [US-10 — Come visitatore, voglio segnare i progetti che mi piacciono, così li ritrovo senza cercarli.](./US-10-segnare-i-preferiti.md)
- [US-11 — Come cliente, voglio recensire i progetti che ho comprato, così chi visita sa come si stampano prima di comprarli.](./US-11-recensire-i-progetti-comprati.md)
- [US-12 — Come visitatore, voglio ordinare il catalogo per prezzo o per voto, così trovo prima il progetto che fa per me.](./US-12-ordinare-il-catalogo.md)
- [US-13 — Come cliente, voglio ricomprare un ordine già fatto, così ritrovo gli stessi progetti nel carrello senza cercarli.](./US-13-ricomprare-un-ordine.md)
- [US-14 — Come visitatore, voglio che l'assistente tenga conto delle recensioni, così scelgo anche in base a chi ha già stampato.](./US-14-il-voto-nelle-risposte.md)
- [US-15 — Come visitatore, voglio una pagina per ogni progetto, così lo guardo bene prima di comprarlo e posso condividerne l'indirizzo.](./US-15-la-pagina-di-un-progetto.md)
- [US-16 — Come visitatore, voglio filtrare il catalogo per tempo di stampa, così trovo che cosa posso stampare nel tempo che ho.](./US-16-filtrare-per-tempo-di-stampa.md)
- [US-17 — Come visitatore, voglio condividere un progetto con un pulsante, così lo mando a chi potrebbe volerlo.](./US-17-condividere-un-progetto.md)
- [US-18 — Come visitatore, voglio vedere che cosa ha comprato anche chi ha comprato un progetto, così scopro progetti che stanno bene insieme.](./US-18-ha-comprato-anche.md)
- [US-19 — Come visitatore, voglio vedere progetti simili a quello che guardo, così trovo un'alternativa senza tornare al catalogo.](./US-19-progetti-simili.md)
- [US-20 — Come visitatore, voglio tornare al catalogo come l'avevo lasciato, così non rifaccio filtro e ricerca per ogni progetto che guardo](./US-20-tornare-al-catalogo.md)
- [US-21 — Come visitatore, voglio chiedere all'assistente progetti simili a uno, così trovo un'alternativa parlando](./US-21-simili-dall-assistente.md)
- [US-22 — Come cliente, voglio sapere se ho già comprato il progetto che guardo, così non lo ricompro per sbaglio.](./US-22-sapere-se-ho-gi-comprato-il.md)
- [US-23 — Come visitatore, voglio chiedere all'assistente un'alternativa che costa meno, così trovo un progetto simile per la spesa che ho in mente.](./US-23-chiedere-all-assistente-un-alternativa-che.md)
- [US-24 — Come visitatore, voglio mettere nel carrello tutti i miei preferiti insieme, così non li aggiungo uno alla volta.](./US-24-mettere-nel-carrello-tutti-i-miei.md)
