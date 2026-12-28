# Mini Shop

Un piccolo negozio online dimostrativo che vende progetti per stampanti 3D. Serve a provare le skill di [dev-flow](https://github.com/lukedj78/dev-flow) su un'applicazione vera. Pagamenti, account e file sono finti: non inserire dati reali.

## Avviare l'app

Servono [Node 24](https://nodejs.org) e [pnpm](https://pnpm.io). Non servono chiavi né servizi esterni.

```bash
pnpm install
pnpm dev
```

Il negozio si apre su http://localhost:3000 in italiano e su http://localhost:3000/en in inglese. La pagina `/showcase` mostra i componenti con lo stile del progetto.

## Controlli

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm build && pnpm test:e2e
```

La prima volta i test nel browser chiedono `pnpm exec playwright install chromium`. La CI esegue gli stessi controlli a ogni pull request.

## Documenti

- [Idea](.workflow/PROJECT.md), [requisiti](.workflow/PRD.md), [attività](.workflow/tasks.md)
- [Regole di stile](.workflow/DESIGN.md)
- [Elenco delle schermate](docs/wireframes/screen-inventory.md)

## Rami

Il progetto usa Git flow: `main` contiene solo versioni pubblicate, il lavoro entra in `develop` con una pull request.
