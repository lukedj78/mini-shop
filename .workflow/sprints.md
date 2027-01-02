# Sprint

Uno sprint dura due settimane e su GitHub è una milestone. Le issue stanno nell'ordine in cui conviene farle.

## Sprint 1 — Prima versione

Dal 28 dicembre 2026 al 10 gennaio 2027. Obiettivo: un negozio completo e provato, dal catalogo all'ordine, con l'assistente, pronto per la 1.0.0. 13 issue, 64 ore stimate.

- P1: #2, #3, #4, #5, #6, #7, #9, #8, #10, #11, #12, #14
- P2: #13

Entrata a sprint iniziato: #94, i preferiti (US-10), decisa da chi mantiene il progetto il 29 dicembre 2026 e prevista per la 1.2.0. Non sposta altro lavoro: le 13 issue dello sprint sono già chiuse.

Entrata a sprint iniziato: #182, le recensioni (US-11), decisa da chi mantiene il progetto il 29 dicembre 2026 e prevista per la 1.2.0. Rischio alto: una tabella nuova, e una persona non deve poter scrivere o cambiare la recensione di un'altra. Non sposta altro lavoro.

Entrata a sprint iniziato: #187, l'ordinamento del catalogo (US-12), decisa da chi mantiene il progetto il 29 dicembre 2026 e prevista per la 1.2.0. Rischio basso. Non sposta altro lavoro.

### Verifica

Obiettivo raggiunto: il negozio è completo, dal catalogo all'ordine, con l'assistente. Chiuso il 30 dicembre 2026, undici giorni prima della data: 16 issue, 40 punti, nessuna riportata. Sono pubblicate le versioni 1.0.0 e 1.1.0; preferiti, recensioni e ordinamento aspettano la 1.2.0.

Si può sfogliare e ordinare il catalogo, cercare, segnare i preferiti, comprare con la carta di prova, scaricare i file, recensire quello che si è comprato e chiedere all'assistente.

Lo sprint non ha avuto un suo libro di prova. Le issue concluse provate a parte sono 21, una rimandata indietro (#133); 15 aspettano ancora una prova.

### Retrospettiva

- 15 issue concluse non le ha provate nessuno dopo l'unione → un giro di prove unico prima di chiudere lo sprint 2. proposta
- Una pull request con soli requisiti fa risultare «in lavorazione» issue che nessuno ha cominciato → correggere la regola in dev-flow. proposta

## Sprint 2 — Comprare di nuovo e scegliere meglio

Dal 30 dicembre 2026 all'11 gennaio 2027. Obiettivo: chi ha già comprato ricompra senza cercare, e chi sceglie vede tutto di un progetto in una pagina. 3 issue, 10 punti, 20 ore stimate. Le tre idee le ha scelte chi mantiene il progetto il 30 dicembre 2026 (#196); previste per la 1.3.0.

- P3: #197, #198, #199

### Verifica

Obiettivo raggiunto il 30 dicembre 2026, il primo giorno: 3 issue, 10 punti, nessuna riportata.

- Dal dettaglio di un ordine «Ricompra» rimette nel carrello gli stessi progetti.
- L'assistente dice voto medio e numero di recensioni, e risponde a «qual è il più apprezzato?».
- Ogni progetto ha una pagina sua, con le recensioni dentro e un indirizzo da condividere.

Libro di prova: 22 casi su 22 superati. Esplorando sono usciti #208 e #209, e correggendoli #212 e #214. I primi tre sono corretti e provati.

Tutto è su `develop`, non ancora pubblicato: la versione che si usa è la 1.1.0.

### Retrospettiva

Le proposte dello sprint 1 hanno funzionato: il giro di prove unico ha provato anche le 14 issue rimaste indietro, e la regola sulle pull request con soli requisiti è corretta in dev-flow.

- Ogni pull request di dev-flow si ferma perché la lettura di sicurezza non apre i pacchetti compressi, e la domanda arriva ogni volta a chi mantiene il progetto → considerarli letti quando lo script conferma che sono uguali ai sorgenti già letti. approvata, in dev-flow #150
- Il secondo agente ha rimandato indietro tutte e quattro le correzioni (#208, #209, #212, #214), sempre per un caso accanto a quello segnalato → chi corregge prova da sé, prima di chiedere la lettura, le domande e gli stati vicini, e li scrive nella pull request. approvata, in dev-flow #150

## Sprint 3 — Scoprire altri progetti dalla pagina di uno

Dal 30 dicembre 2026 al 12 gennaio 2027. Obiettivo: chi guarda un progetto ne trova altri adatti, e chi sfoglia sceglie in base al tempo che ha. 4 issue, 9 punti, 17 ore stimate. Le quattro funzioni le ha approvate chi mantiene il progetto il 30 dicembre 2026 (#217); previste per la 1.4.0.

- P3: #224, #225, #226, #227
- #227 dopo #226: stanno nella stessa parte della pagina
- Libro di prova: `docs/test-book/sprint-3.md`

### Verifica

Obiettivo raggiunto il 30 dicembre 2026, il primo giorno: 4 issue, 9 punti, nessuna riportata.

- Il catalogo si filtra per tempo di stampa, insieme alla ricerca e all'ordine.
- «Condividi» manda un progetto a qualcuno, e il collegamento mostra disegno, nome e prezzo.
- La pagina di un progetto mostra che cosa hanno comprato le stesse persone, quando sono almeno tre.
- «Progetti simili» ne propone fino a tre anche senza ordini.

Libro di prova: 24 casi su 24 superati. L'esplorazione è stata breve e non ha trovato errori. Il pannello di condivisione di un telefono vero non l'ha provato nessuno.

Tutto è su `develop`, non ancora pubblicato: la versione che si usa è la 1.1.0.

### Retrospettiva

Provare i casi vicini prima di chiedere la lettura ha aiutato: il secondo agente ha rimandato indietro due pull request su quattro, nello sprint 2 erano tutte.

- Nella #231 due disegni alti uscivano dal riquadro e coprivano il nome: chi l'ha costruita aveva guardato solo progetti con il disegno basso → prima di chiedere la lettura, guardare la pagina con il disegno più alto e il nome più lungo. approvata, in `AGENTS.md`
- Un riquadro nuovo ha rotto prove di altre funzioni, perché cercavano in tutta la pagina: una volta nella #231, due nella #232 → scrivere in `AGENTS.md` che una prova cerca dentro l'elenco con il suo nome. approvata, in `AGENTS.md`

## Sprint 4 — Ritrovare il filo tra catalogo e progetti

Dal 30 dicembre 2026 al 12 gennaio 2027. Obiettivo: chi guarda un progetto torna dov'era, e trova un'alternativa anche parlando con l'assistente. 2 issue, 3 punti, 6 ore stimate. Le due funzioni le ha approvate chi mantiene il progetto il 30 dicembre 2026 (#217); previste per la 1.5.0.

- P3: #236, #237
- Fuori dal conto: #234, il disegno deformato nell'anteprima di un collegamento condiviso
- Libro di prova: `docs/test-book/sprint-4.md`

### Verifica

Obiettivo raggiunto il 30 dicembre 2026, il primo giorno: 2 issue, 3 punti, nessuna riportata.

- «Torna al catalogo» riporta al filtro, alla ricerca e all'ordine che si erano scelti, e al progetto da cui si era partiti.
- L'assistente propone fino a tre progetti simili a quello che gli si nomina, anche entro un tempo.
- Corretti tre errori: il disegno schiacciato nell'anteprima dei collegamenti (#234), le mezz'ore ignorate dall'assistente (#241), gli acquisti degli altri presi per i propri ordini (#242).

Libro di prova: 22 casi su 22 superati. La prova libera ha trovato quattro errori: #245, #246, #247, #248.

Tutto è su `develop`, non ancora pubblicato: la versione che si usa è la 1.1.0.

### Retrospettiva

Guardare la pagina con il disegno più alto, regola nata nello sprint 3, qui non è servita: nessun disegno è uscito dal riquadro.

- La #244 è tornata indietro sei volte. Ogni parola aggiunta per una domanda ne faceva sbagliare un'altra vicina, e si è fermata solo confrontando le risposte di prima e di dopo su un elenco fisso → scrivere in `AGENTS.md` che chi cambia come l'assistente legge le domande fa quel confronto prima di chiedere la lettura. approvata, in `AGENTS.md`
- La #243 è stata unita da un agente anche se `gitflow.py ready` diceva di no: il comando era seguito da un altro, che ha nascosto il rifiuto → scrivere in `AGENTS.md` che quel comando si lancia da solo e si unisce solo se finisce bene. approvata, in `AGENTS.md`
- Il controllo della #240 si è fermato dopo 15 minuti mentre scaricava il browser, e gli agenti non possono rilanciarlo → dare a quel passaggio un limite suo, di pochi minuti, e un secondo tentativo. approvata, #309

## Sprint 5 — Comprare sapendo che cosa si ha già

Dal 31 dicembre 2026 all'11 gennaio 2027. Obiettivo: chi torna sul negozio sa che cosa ha già comprato, trova un'alternativa che costa meno e riempie il carrello dai preferiti. 3 issue, 4 punti, 7 ore stimate. Le tre funzioni le ha approvate chi mantiene il progetto il 30 dicembre 2026 (#249); previste per la 1.6.0.

- P3: #265, #266, #267
- Libro di prova: `docs/test-book/sprint-5.md`

### Verifica

Obiettivo raggiunto il 31 dicembre 2026, il primo giorno: 3 issue, 4 punti, nessuna riportata.

- La pagina di un progetto dice a chi è entrato che l'ha già comprato, con il collegamento all'ordine.
- L'assistente propone un'alternativa che costa meno, o entro un prezzo.
- In «Preferiti» un pulsante mette nel carrello tutti i progetti segnati.

Libro di prova: 32 casi su 32 superati, 6 delle funzioni nuove e 26 dei percorsi principali del negozio. Riprovati a parte anche otto errori corretti prima, #246, #248, #253, #254, #255, #256, #257 e #258: funzionano, e l'esito è scritto su ogni issue. Riprovando la #246 è emersa la #274; la prova libera ha trovato la #275 e la #276. Sono tre errori piccoli dell'assistente.

Tutto è su `develop`, non ancora pubblicato: la versione che si usa è la 1.5.0.

### Retrospettiva

Confrontare le risposte dell'assistente di prima e di dopo, regola nata nello sprint 4, ha funzionato: nella #273 nessuna delle 1295 domande di prima ha cambiato risposta.

- Quell'elenco di 1295 domande sta solo sulla macchina di un agente: chi arriva dopo deve rifarlo → tenerlo nel repository, con il comando che confronta le risposte. approvata, #308

## Sprint 6 — Ritrovare subito i file comprati

Dal 1 al 13 gennaio 2027. Obiettivo: chi ha comprato ritrova tutti i suoi file in una pagina. 3 issue, 6 punti, 9 ore stimate. Le tre idee le ha approvate chi mantiene il progetto il 1 gennaio 2027 (#298); la pagina è prevista per la 1.7.0.

- P3: #307, #308, #309
- #307: il disegno della pagina lo approva chi mantiene il progetto prima del codice
- Libro di prova: `docs/test-book/sprint-6.md`

## Fuori dallo sprint

- Sfogliare il catalogo per tipo: tra le idee dopo lo Sprint 3 (#217), non scelta per ora

- Progetti simili con un modello AI: tra le idee, da riparlarne verso i 50 progetti
- #15, ricerca per nome, prevista per la 1.1.0
