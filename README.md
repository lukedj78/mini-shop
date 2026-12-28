# Mini Shop

Un piccolo negozio online dimostrativo che vende progetti per stampanti 3D. Serve a provare le skill di [dev-flow](https://github.com/lukedj78/dev-flow) su un'applicazione vera. Pagamenti, account e file sono finti: non inserire dati reali.

## Avviare l'app

Servono [Node 24](https://nodejs.org) e [pnpm](https://pnpm.io). Non servono chiavi né servizi esterni.

```bash
pnpm install
pnpm dev
```

Il negozio si apre su http://localhost:3000 in italiano e su http://localhost:3000/en in inglese. La pagina `/showcase` mostra i componenti con lo stile del progetto.

Il database è un file che l'app crea da sola in `data/`, con otto progetti, due codici sconto (`MINI15` e `ESTATE20`, che è scaduto) e l'account di prova `ada@example.com`. I codici per entrare non partono per email: compaiono nella pagina, nella casella dimostrativa. Le carte di prova sono nella pagina di pagamento.

## L'assistente

Il pulsante «Assistente» apre un agente [eve](https://eve.dev) che consiglia i progetti e legge gli ordini di chi ha fatto l'accesso. Può solo leggere. Le risposte sono fisse (`agent/lib/program.ts`), quindi non serve una chiave: per usare un modello vero si cambia `model` in `agent/agent.ts`.

## Controlli

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm test:agent
pnpm build && pnpm test:e2e
```

La prima volta i test nel browser chiedono `pnpm exec playwright install chromium`. La CI esegue gli stessi controlli a ogni pull request.

## Documenti

- [Idea](.workflow/PROJECT.md), [requisiti](.workflow/PRD.md), [attività](.workflow/tasks.md)
- [Regole di stile](.workflow/DESIGN.md)
- [Elenco delle schermate](docs/wireframes/screen-inventory.md)

## Rami

Il progetto usa Git flow: `main` contiene solo versioni pubblicate, il lavoro entra in `develop` con una pull request.
