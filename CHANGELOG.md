# Versioni

## 1.6.0 — 31 dicembre 2026

Novità:

- La pagina di un progetto dice se è già stato comprato e porta all’ordine (#265).
- «Aggiungi tutti al carrello» mette nel carrello tutti i preferiti con un pulsante (#267), e dice quale non è più in vendita (#283).
- L’assistente propone progetti simili che costano meno (#266, #276, #281). Dopo un elenco di progetti simili, «E più economico?» o «E in meno di 3 ore?» cercano tra quelli (#282).

Corretto:

- L’assistente non legge più «più di 3 ore» come «al massimo 3 ore» (#248).
- Se si chiede il prezzo di due progetti, l’assistente risponde per tutti e due (#256). Capisce altre domande su che cosa comprano gli altri (#246, #274).
- Se si chiede qualcosa di simile a un progetto non più in vendita, l’assistente domanda a quale (#258). Se un prezzo massimo è scritto senza «euro», chiede se sono euro o ore (#275).
- Due tocchi su «Invia» non mostrano più l’errore «Scrivi una domanda.» (#254).
- Se la sessione è finita, «Scarica» ed «Esporta in CSV» lo spiegano (#255).
- Con il testo ingrandito su un telefono piccolo i titoli restano interi (#253) e la conversazione con l’assistente ha più posto (#257).
- «1.5» copie nel carrello diventa 2 e non più 15 (#284).

Da sapere prima di aggiornare:

- Ordini, carrelli, preferiti e recensioni restano. Prima di aggiornare conviene copiare la cartella `data/`.

## 1.5.0 — 30 dicembre 2026

Raccoglie quattro giri di lavoro: le versioni 1.2.0, 1.3.0 e 1.4.0 non sono mai uscite.

Novità:

- Ogni progetto ha una pagina sua, con disegno, descrizione, tempo di stampa, prezzo e recensioni. Da lì si può condividere, con un’anteprima per chi riceve il collegamento.
- Chi ha comprato un progetto può recensirlo con un voto e un commento, e poi modificare o eliminare la recensione. Il catalogo mostra il voto medio.
- Un cuore su ogni progetto lo mette tra i preferiti, anche senza entrare. La pagina «Preferiti» li raccoglie (#94).
- Il catalogo si ordina per prezzo o per voto (#187) e si filtra per tempo di stampa (#224). «Torna al catalogo» lo ritrova com’era (#236).
- «Ricompra» rimette nel carrello i progetti di un ordine già fatto (#197).
- La pagina di un progetto propone progetti simili (#227) e quelli comprati anche dagli altri, senza dire quante persone né chi (#226).
- L’assistente conosce i voti (#198) e propone progetti simili a uno (#237).

Corretto:

- Un progetto tolto dalla vendita mentre il catalogo è aperto non sparisce più senza un avviso (#154, #178).
- L’avviso delle 99 copie non sposta più prezzi e pulsanti della riga (#158).
- Con il testo ingrandito il pagamento resta nello schermo di un telefono piccolo, e il negozio segue il carattere scelto nel browser (#161, #177).
- Dopo l’accesso si torna alla pagina degli ordini che era stata chiesta (#162, #174).
- La ricerca trova un nome scritto con due spazi di seguito (#163).

Da sapere prima di aggiornare:

- Al primo avvio il database si aggiorna da solo. Ordini e carrelli restano. Prima di aggiornare conviene copiare la cartella `data/`.
- Le recensioni sono pubbliche e compaiono subito, con il nome dell’account di chi le scrive.
- Il collegamento di un progetto che l’assistente e gli agenti esterni ricevono ora porta alla pagina del progetto.

Problemi noti:

- L’assistente legge «più di 3 ore» come «al massimo 3 ore» (#248).
- Se si chiede il prezzo di due progetti insieme, l’assistente risponde per uno solo (#256). Non capisce ancora alcune domande su che cosa comprano gli altri (#246), e se si chiede qualcosa di simile a un progetto non più in vendita non domanda a quale (#258).
- Con due tocchi su «Invia» la domanda parte, ma compare l’errore «Scrivi una domanda.» (#254).
- Se la sessione è finita, «Scarica» ed «Esporta in CSV» non scaricano niente e non lo spiegano: basta entrare di nuovo (#255).
- Su un telefono piccolo con il testo al 200% alcuni titoli si spezzano a metà parola (#253) e alla conversazione con l’assistente resta poco spazio (#257).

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
