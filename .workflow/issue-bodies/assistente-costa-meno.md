Sprint 5 · P3 · Epic «Dopo la prima versione» · US-23. Rischio basso: l'assistente continua a leggere solo il catalogo pubblico.

**Cosa fare:** rispettare «più economico» e un prezzo massimo quando si chiede un progetto simile.
Riferimento: [tasks.md](https://github.com/lukedj78/mini-shop/blob/742517948566d21e62bf1ea1dcccfe9bd994a449/.workflow/tasks.md#L243)

## Cosa è stato deciso

La funzione l'ha approvata chi mantiene il progetto il 30 dicembre 2026 (#249). Dove è scritto «scelto dagli agenti», vale con l'unione della PR dei requisiti:

- a «Hai qualcosa di simile al Vaso a spirale, ma più economico?» l'assistente propone solo i progetti simili che costano meno del Vaso, nell'ordine di US-19. Se non ce ne sono lo dice. ([PRD.md](https://github.com/lukedj78/mini-shop/blob/742517948566d21e62bf1ea1dcccfe9bd994a449/.workflow/PRD.md#L181))
- vale anche con un prezzo: «simile al Vaso, sotto i 3 euro». «Sotto» e «meno di» lasciano fuori il prezzo esatto, «al massimo» e «fino a» lo comprendono. (Il prezzo esatto: scelto dagli agenti.) ([PRD.md](https://github.com/lukedj78/mini-shop/blob/742517948566d21e62bf1ea1dcccfe9bd994a449/.workflow/PRD.md#L182))
- si somma al tempo massimo di US-21. Un progetto con lo stesso prezzo non costa meno. (Scelto dagli agenti.) ([PRD.md](https://github.com/lukedj78/mini-shop/blob/742517948566d21e62bf1ea1dcccfe9bd994a449/.workflow/PRD.md#L183))
- contano i prezzi di una copia del catalogo, senza sconti. (Scelto dagli agenti.) ([PRD.md](https://github.com/lukedj78/mini-shop/blob/742517948566d21e62bf1ea1dcccfe9bd994a449/.workflow/PRD.md#L184))
- vale in italiano e in inglese. Anche un agente esterno, che cerca nel catalogo via MCP, può indicare un prezzo massimo. (Scelto dagli agenti.) ([PRD.md](https://github.com/lukedj78/mini-shop/blob/742517948566d21e62bf1ea1dcccfe9bd994a449/.workflow/PRD.md#L185))

## Criteri di accettazione

- [ ] «Hai qualcosa di simile al Vaso a spirale, ma più economico?» dà Razzo da scrivania e Portapenne esagonale, e non il Paralume
- [ ] «Qualcosa di simile al Vaso sotto i 2,30 euro» dà il solo Razzo da scrivania
- [ ] «Qualcosa di simile alla Trottola, ma più economico» dice che non ce ne sono
- [ ] Prezzo e tempo massimo valgono insieme
- [ ] Il prezzo esatto è fuori con «sotto» e «meno di», dentro con «al massimo» e «fino a»
- [ ] Funziona in italiano e in inglese; un agente esterno può indicare un prezzo massimo via MCP
- [ ] Le altre domande rispondono come prima: risposte di prima e di dopo confrontate su un elenco fisso

## File probabilmente coinvolti

`agent/tools/find_projects.ts`, `agent/lib/program.ts`, `agent/instructions.md`, `evals/`, `tests/program.test.ts`

## Dipendenze

Prima: la PR con i requisiti di US-23. Nessuna.

## Schermate coinvolte

Il pannello dell'assistente, su computer e telefono: [cartella](https://github.com/lukedj78/mini-shop/tree/742517948566d21e62bf1ea1dcccfe9bd994a449/docs/wireframes/png). L'aspetto non cambia.

## Fatto per la verifica

- [ ] Criteri verificati e test verdi in CI
- [ ] Revisione indipendente del diff
- [ ] Testi in italiano e in inglese

Stima: 2 h, 1 punto. Fonti: PRD.md, tasks.md e screen-inventory.md.
