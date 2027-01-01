# Integrazioni pronte per l'assistente

Lista breve presa dal [catalogo ufficiale di eve](https://eve.dev/integrations), letto il 31 dicembre 2026. Le descrizioni vengono dal catalogo: niente è stato installato o provato. La scelta è di chi mantiene il progetto, e «nessuna» è una risposta valida.

## Di che cosa ha bisogno l'assistente

Vive nel pannello del negozio, legge il catalogo e gli ordini di chi è entrato, non cambia niente e non ricorda chi torna. Risponde un programma fisso, non un modello di intelligenza artificiale: non serve nessuna chiave e in CI dà sempre le stesse risposte. Il negozio gira solo in locale, con dati inventati.

## Le voci

| Voce | Che cosa farebbe qui | A che cosa fare attenzione | Consiglio |
|---|---|---|---|
| [Jaeger](https://eve.dev/integrations/jaeger) | Mostra i passi di ogni risposta: domanda, strumenti usati, tempi | Va avviato un programma in più accanto al negozio | Solo se si passa a un modello vero e si resta in locale |
| [Langfuse](https://eve.dev/integrations/langfuse) | Lo stesso, in un servizio online | Serve un account; domande e risposte escono dal negozio | Quando il negozio sarà pubblicato |
| [Sentry](https://eve.dev/integrations/sentry-instrumentation) | Lo stesso, accanto agli errori delle pagine | Come Langfuse. Se ne sceglie uno solo | In alternativa a Langfuse, se servono anche gli errori del sito |
| [File memory](https://eve.dev/integrations/file) | Ricorda le preferenze di chi torna, separate per persona | È una funzione nuova: tiene dati di una persona, e online usa un archivio di Vercel che può costare | No, finché non è una funzione decisa |
| [Self-Improvement](https://eve.dev/integrations/self-improvement) | Rilegge le conversazioni e propone correzioni con una pull request | Vuole un progetto pubblicato su Vercel e un uso vero | No, per ora |

## Lasciate fuori

- [Web Chat](https://eve.dev/integrations/eve): il pannello del negozio c'è già.
- GitHub Tools, Context7 e agent-browser: servono a chi lavora sul codice o usa pagine web, e questo assistente non fa nessuna delle due cose.
- Pagamenti, email e messaggi: l'assistente non paga e non scrive a nessuno.

## Consiglio

Nessuna, per ora. Con un programma fisso e il negozio in locale, i test automatici mostrano già che cosa risponde e dove sbaglia. Conviene riaprire la lista il giorno in cui l'assistente userà un modello vero o il negozio andrà online.
