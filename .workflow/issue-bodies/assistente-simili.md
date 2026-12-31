Sprint 4 · P3 · Epic «Dopo la prima versione» · US-21. Rischio medio: cambia quello che l'assistente riceve, e non deve arrivargli che cosa hanno comprato gli altri.

**Cosa fare:** trovare un'alternativa a un progetto parlando con l'assistente.
Riferimento: [tasks.md](https://github.com/lukedj78/mini-shop/blob/2de35b6ae89b1235736fd5e013c9b5dc5137cef2/.workflow/tasks.md#L223)

## Cosa è stato deciso

La funzione l'ha approvata chi mantiene il progetto il 30 dicembre 2026 (#217). Dove è scritto «scelto dagli agenti», vale con l'unione della PR dei requisiti:

- a «Hai qualcosa di simile al Vaso a spirale?» l'assistente dice i nomi dei progetti simili, fino a tre, e mostra la scheda di ognuno. Valgono etichette e ordine di US-19, con lo stesso calcolo. (Le schede di tutti: scelto dagli agenti.) ([PRD.md](https://github.com/lukedj78/mini-shop/blob/2de35b6ae89b1235736fd5e013c9b5dc5137cef2/.workflow/PRD.md#L169))
- l'assistente non dice e non riceve che cosa hanno comprato gli altri. Per questo il suo elenco non toglie i progetti che la pagina mostra già in «Chi ha comprato questo ha comprato anche». (Scelto dagli agenti.) ([PRD.md](https://github.com/lukedj78/mini-shop/blob/2de35b6ae89b1235736fd5e013c9b5dc5137cef2/.workflow/PRD.md#L170))
- con un tempo massimo («simile al Vaso, in meno di due ore») propone solo i progetti che ci stanno. Se non ne resta nessuno lo dice. (Scelto dagli agenti.) ([PRD.md](https://github.com/lukedj78/mini-shop/blob/2de35b6ae89b1235736fd5e013c9b5dc5137cef2/.workflow/PRD.md#L171))
- se la domanda non nomina un progetto in vendita, chiede a quale. (Scelto dagli agenti.) ([PRD.md](https://github.com/lukedj78/mini-shop/blob/2de35b6ae89b1235736fd5e013c9b5dc5137cef2/.workflow/PRD.md#L172))
- vale in italiano e in inglese. Anche un agente esterno, che cerca nel catalogo via MCP, può chiedere i progetti simili: sono già pubblici. (Scelto dagli agenti.) ([PRD.md](https://github.com/lukedj78/mini-shop/blob/2de35b6ae89b1235736fd5e013c9b5dc5137cef2/.workflow/PRD.md#L173))

## Criteri di accettazione

- [ ] «Hai qualcosa di simile al Vaso a spirale?» dà Paralume a coste, Razzo da scrivania e Portapenne esagonale, in quest'ordine, ognuno con la sua scheda
- [ ] Il calcolo è quello della pagina, in un punto solo del codice
- [ ] L'elenco dell'assistente non cambia quando cambiano gli ordini degli altri
- [ ] Con un tempo massimo propone solo chi ci sta; se non ne resta nessuno lo dice
- [ ] Senza un progetto in vendita nella domanda chiede a quale
- [ ] Funziona in italiano e in inglese; un agente esterno può chiedere i progetti simili via MCP
- [ ] Le altre domande all'assistente rispondono come prima

## File probabilmente coinvolti

`agent/tools/find_projects.ts`, `agent/lib/program.ts`, `agent/instructions.md`, `lib/shop/related.ts`, `evals/`, `tests/program.test.ts`

## Dipendenze

Prima: la PR con i requisiti di US-21. Nessuna.

## Schermate coinvolte

Il pannello dell'assistente, su computer e telefono: [cartella](https://github.com/lukedj78/mini-shop/tree/2de35b6ae89b1235736fd5e013c9b5dc5137cef2/docs/wireframes/png). L'aspetto non cambia.

## Fatto per la verifica

- [ ] Criteri verificati e test verdi in CI
- [ ] Revisione indipendente del diff
- [ ] Testi in italiano e in inglese

Stima: 4 h, 2 punti. Fonti: PRD.md, tasks.md e screen-inventory.md.
