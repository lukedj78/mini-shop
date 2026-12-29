# Versioni

## 1.1.0 — 29 dicembre 2026

Novità:

- Ricerca dei progetti per nome nella pagina iniziale, in italiano e in inglese (#15).
- Ogni ordine ha una ricevuta, con il nome di chi ha pagato e un riferimento del pagamento.
- Un ordine si esporta in un file CSV, da aprire con un foglio di calcolo (#84).
- Il carrello mostra il giorno in cui è stato iniziato.
- «I miei ordini» mostra 50 ordini per pagina e si apre subito anche quando sono migliaia (#92).

Cambia:

- Uscendo dall’account il carrello su quel browser si svuota (#133).
- Un codice sconto scaduto non vale più, e il carrello lo dice. Chi aveva già aperto la pagina di pagamento ha 30 minuti dalla scadenza per pagare con lo sconto (#76, #114, #155).

Corretto:

- Con 99 copie nel carrello, «Aggiungi» diceva di averne aggiunta un’altra. Ora spiega che 99 è il massimo (#91, #150).
- La conferma del pagamento non ricompare ogni volta che si riapre un ordine (#88).
- Su un telefono piccolo le parole lunghe e la voce «Ordini» non escono più dallo schermo (#122, #123).
- In inglese ordini e assistente dicono «design», come il resto del sito (#125).

Da sapere prima di aggiornare:

- Al primo avvio il database si aggiorna da solo. Gli ordini già fatti restano; la loro ricevuta non ha il riferimento del pagamento, che prima non esisteva.

Problemi noti:

- Un progetto tolto dalla vendita mentre il catalogo è aperto sparisce senza un avviso sullo schermo (#154).
- Quando compare l’avviso delle 99 copie, prezzi e pulsanti della stessa riga non sono più allineati (#158).
- Con un telefono molto piccolo e il testo ingrandito al 200%, la pagina di pagamento esce dallo schermo: gli importi si leggono scorrendo di lato (#161).
- Aprendo da usciti una pagina degli ordini diversa dalla prima, dopo l’accesso si arriva alla prima (#162).
- La ricerca non trova un nome scritto con due spazi di seguito (#163).

## 1.0.2 — 28 dicembre 2026

- Da un ordine con più progetti si scaricano di nuovo tutti i file, non solo il primo (#53).

## 1.0.1 — 28 dicembre 2026

- Lo scaricamento di un file non carica più tutto l’ordine.

## 1.0.0 — 28 dicembre 2026

La prima versione: un negozio completo, dal catalogo all'ordine.

- Catalogo di otto progetti da stampare, in italiano e in inglese.
- Carrello con quantità, totali e un codice sconto alla volta.
- Registrazione e accesso con un codice o una passkey, senza password. I codici compaiono nella pagina: nessuna email parte davvero.
- Pagamento simulato con carte di prova, accettate o rifiutate.
- Storico degli ordini e file dei progetti comprati.
- Un assistente che consiglia i progetti e risponde sui propri ordini, con risposte fisse e senza chiavi.
- Catalogo leggibile da altri agenti via MCP, e pagine usabili dall'agente del browser.

Tutti i dati sono inventati. Il negozio va usato solo sul proprio computer.

La ricerca per nome (#15) arriva con la 1.1.0.
