Sprint 2 · P3 · Epic «Dopo la prima versione» · US-14. Rischio basso: l'assistente continua a leggere soltanto, e solo dati già pubblici.

**Cosa fare:** far dire all'assistente il voto medio e il numero di recensioni dei progetti.
Riferimento: [tasks.md](https://github.com/lukedj78/mini-shop/blob/e922f1b7896516242b98f5b0e6993df1b521462f/.workflow/tasks.md#L151)

## Cosa è stato deciso

L'idea l'ha approvata chi mantiene il progetto il 30 dicembre 2026 (#196). Dove è scritto «scelto dagli agenti», vale con l'unione della PR dei requisiti:

- quando l'assistente parla di un progetto recensito dice il voto medio e il numero di recensioni, uguali a quelli del catalogo. Se non ha recensioni non dice niente. ([PRD.md](https://github.com/lukedj78/mini-shop/blob/e922f1b7896516242b98f5b0e6993df1b521462f/.workflow/PRD.md#L131))
- a «qual è il più apprezzato?» risponde con il progetto che il catalogo mette primo per «Voto più alto». Se nessun progetto ha recensioni lo dice, e non ne inventa uno. (A parità vale la regola di US-12: scelto dagli agenti.) ([PRD.md](https://github.com/lukedj78/mini-shop/blob/e922f1b7896516242b98f5b0e6993df1b521462f/.workflow/PRD.md#L132))
- non riporta i commenti né i nomi di chi li ha scritti: i suoi strumenti non glieli danno. Per leggerli rimanda al progetto. ([PRD.md](https://github.com/lukedj78/mini-shop/blob/e922f1b7896516242b98f5b0e6993df1b521462f/.workflow/PRD.md#L133))
- la scheda del progetto nella conversazione mostra il voto medio e il numero di recensioni. (Scelto dagli agenti.) ([PRD.md](https://github.com/lukedj78/mini-shop/blob/e922f1b7896516242b98f5b0e6993df1b521462f/.workflow/PRD.md#L134))
- vale in italiano e in inglese. Anche un agente esterno, che cerca nel catalogo via MCP, legge voto medio e numero: sono già pubblici. (Scelto dagli agenti.) ([PRD.md](https://github.com/lukedj78/mini-shop/blob/e922f1b7896516242b98f5b0e6993df1b521462f/.workflow/PRD.md#L135))

## Criteri di accettazione

- [ ] Parlando di un progetto recensito dice voto medio e numero di recensioni, uguali a quelli del catalogo
- [ ] Di un progetto senza recensioni non dice niente sul voto
- [ ] A «qual è il più apprezzato?» risponde con il primo progetto di «Voto più alto»
- [ ] Se nessun progetto ha recensioni lo dice
- [ ] Gli strumenti non restituiscono commenti né nomi di chi ha scritto
- [ ] La scheda nella conversazione mostra voto e numero
- [ ] Vale in italiano e in inglese, e la ricerca via MCP restituisce voto e numero

## File probabilmente coinvolti

`agent/tools/find_projects.ts`, `agent/tools/show_project.ts`, `agent/instructions.md`, `agent/lib/program.ts`, `components/assistant/answer.tsx`, `lib/shop/plain.ts`, `evals/`

## Dipendenze

Prima: la PR con i requisiti di US-14. Nessuna. Se arriva dopo la pagina di ogni progetto, la scheda porta già lì.

## Schermate coinvolte

A5 Assistente, su computer e telefono: [cartella](https://github.com/lukedj78/mini-shop/tree/e922f1b7896516242b98f5b0e6993df1b521462f/docs/wireframes/png).

![A5-rated-desktop](https://raw.githubusercontent.com/lukedj78/mini-shop/e922f1b7896516242b98f5b0e6993df1b521462f/docs/wireframes/png/A5-rated-desktop.png)

## Fatto per la verifica

- [ ] Criteri verificati e test verdi in CI
- [ ] Revisione indipendente del diff
- [ ] Testi in italiano e in inglese

Stima: 3 h, 2 punti. Fonti: PRD.md, tasks.md e screen-inventory.md.
