# Mini Shop — PRD

## Problem

Per provare il flusso dei bug serve un'applicazione che faccia promesse precise: senza una regola scritta non si può dire se un comportamento è sbagliato. Mini Shop scrive quelle regole per un negozio minimo.

## Solution overview

Mini Shop vende progetti per stampanti 3D: file da scaricare, non oggetti stampati. Ogni progetto si compra con una **licenza di stampa**: la quantità è il numero di copie che si possono stampare. Chi visita il sito sfoglia un catalogo di pochi progetti, li mette nel carrello e può applicare un codice sconto. Per pagare entra con un account dimostrativo o ne crea uno con dati inventati. Il pagamento è simulato: due numeri di carta di prova, uno accettato e uno rifiutato. L'ordine confermato resta nello storico della persona che l'ha fatto, e da lì si scaricano i file, anche questi dimostrativi.

Un assistente, costruito con eve, aiuta a scegliere un progetto e risponde sui propri ordini. Legge soltanto: non paga e non cambia niente.

L'interfaccia è in italiano e in inglese; la lingua predefinita è l'italiano.

## User stories (MVP)

> Assumed: la divisione in storie e i criteri di accettazione — il brief elenca le funzioni («catalogo, carrello, codici sconto, login, storico ordini e pagamento simulato»), i dettagli sono una proposta.

- **US-1.** Come visitatore, voglio sfogliare il catalogo e riempire il carrello, così scelgo cosa comprare.
  - Acceptance: il catalogo mostra nome, descrizione e prezzo di ogni progetto.
  - Acceptance: dal catalogo aggiungo un progetto; aggiungerlo di nuovo aumenta di uno le copie della licenza.
  - Acceptance: se dal catalogo una copia non si può aggiungere perché nel carrello ce ne sono già 99, il motivo si legge sullo schermo accanto al pulsante premuto, che resta attivo. (Scelto dagli agenti il 29 dicembre 2026, #150, non da chi mantiene il progetto: prima il motivo lo sentiva solo chi usa un lettore di schermo.)
  - Acceptance: se dal catalogo, dalla ricerca o dai preferiti premo «Aggiungi» su un progetto che nel frattempo non è più in vendita, lo leggo sullo schermo, anche se la sua scheda è sparita. (Deciso da chi mantiene il progetto il 29 dicembre 2026, #154.)
  - Acceptance: se dal catalogo o dalla ricerca premo il cuore di un progetto che nel frattempo non è più in vendita, per segnarlo o per toglierlo, lo leggo sullo schermo, anche se la sua scheda è sparita. (Deciso da chi mantiene il progetto il 29 dicembre 2026, #178: stesso avviso di «Aggiungi».)
  - Acceptance: nel carrello cambio le copie della licenza (da 1 a 99) o tolgo un progetto, e i totali si aggiornano.
  - Acceptance: il carrello vuoto mostra un messaggio e il collegamento al catalogo.
- **US-2.** Come visitatore, voglio applicare un codice sconto, così pago meno.
  - Acceptance: un codice valido mostra lo sconto e il nuovo totale; maiuscole e spazi attorno non contano.
  - Acceptance: un codice inesistente o già scaduto quando lo inserisco viene rifiutato con un messaggio.
  - Acceptance: un codice scaduto dopo che l'ho inserito non vale più, e il carrello me lo dice. Vale ancora solo se sto già pagando: avevo aperto la pagina di pagamento prima che scadesse, e pago entro 30 minuti dalla scadenza. In quel caso il totale non cambia, anche dopo una carta rifiutata; se dopo la scadenza ricarico la pagina, vedo e pago il prezzo pieno. (Deciso il 28 dicembre 2026, #56 e #76: chi sta pagando ha già visto quel prezzo, chi ha lasciato il codice nel carrello no. Sostituisce: conta solo il momento in cui inserisco il codice.)
  - Acceptance: la pagina di pagamento aperta prima della scadenza vale solo per l'acquisto per cui era stata aperta. Se nel frattempo ho pagato, quello che rimetto nel carrello è un acquisto nuovo: con il codice scaduto si paga il prezzo pieno, anche da una pagina rimasta aperta. (Deciso da chi mantiene il progetto il 29 dicembre 2026, #155.) Lo stesso vale se ho svuotato il carrello e l'ho riempito di nuovo.
  - Acceptance: vale un solo codice alla volta, e si può togliere.
- **US-3.** Come cliente, voglio entrare con il mio account, così posso pagare e ritrovare i miei ordini.
  - Acceptance: scrivo la mia email e ricevo un codice di sei cifre, che vale dieci minuti e una volta sola. Con il codice giusto entro; se è sbagliato, già usato o scaduto vedo un solo messaggio. Dopo cinque tentativi serve un codice nuovo.
  - Acceptance: entrando non perdo il carrello.
  - Acceptance: posso uscire. Uscendo, il carrello su quel browser si svuota. (Deciso il 28 dicembre 2026, #96: su un computer condiviso chi arriva dopo non deve vedere che cosa si stava per comprare.)
  - Acceptance: posso creare una passkey dopo essere entrato, e la volta dopo entrare solo con quella. Se il dispositivo non ne ha una, il messaggio propone il codice.
  - Acceptance: il codice non parte per email: compare in una «casella di prova» accanto al modulo, che dice di essere finta e mostra solo i codici chiesti da quel browser.
- **US-4.** Come cliente, voglio pagare il carrello, così completo l'acquisto.
  - Acceptance: per pagare devo essere entrato; se non lo sono, passo dall'accesso e torno al pagamento.
  - Acceptance: la carta di prova `4242 4242 4242 4242` è accettata e crea un ordine; `4000 0000 0000 0002` è rifiutata e il carrello resta com'era; ogni altro numero non è valido.
  - Acceptance: l'importo addebitato è sempre quello mostrato nella pagina di pagamento. Se nel frattempo il totale è cambiato, l'ordine non parte e la pagina mostra il nuovo totale.
  - Acceptance: dopo il pagamento il carrello è vuoto, e inviare due volte lo stesso pagamento crea un solo ordine.
- **US-5.** Come cliente, voglio vedere i miei ordini, così controllo cosa ho comprato e scarico i file.
  - Acceptance: lo storico elenca tutti i miei ordini confermati, dal più recente.
  - Acceptance: «I miei ordini» mostra 50 ordini per pagina, dal più recente, con i collegamenti alle altre pagine; con 50 ordini o meno non ce ne sono. Un indirizzo con una pagina oltre l'ultima mostra l'ultima; con una che non è un numero da 1 in su mostra la prima. (Pagine da 50 decise da chi mantiene il progetto il 28 dicembre 2026, #92: con migliaia di ordini una pagina sola ci metteva secondi ad aprirsi.)
  - Acceptance: il dettaglio mostra progetti, copie della licenza, prezzi pagati, sconto e totale, anche se il catalogo cambia dopo.
  - Acceptance: dal dettaglio scarico il file di ogni progetto comprato. Il file è dimostrativo e riporta progetto, ordine e copie consentite.
  - Acceptance: dal dettaglio esporto l'ordine in CSV. Il file italiano scrive gli importi con la virgola (`3,90`) e separa le colonne con il punto e virgola; quello inglese usa il punto (`3.90`) e la virgola. (Deciso da chi mantiene il progetto il 28 dicembre 2026, #124: un foglio di calcolo in italiano legge così gli importi come numeri.)
  - Acceptance: vedo solo i miei ordini e scarico solo i miei file; l'indirizzo dell'ordine di un'altra persona risponde come un ordine che non esiste.

- **US-7.** Come visitatore, voglio creare un account con dati inventati, così posso pagare senza usare quelli dimostrativi.
  - Acceptance: servono nome ed email, e non c'è nessuna password; se manca qualcosa, il messaggio sta accanto al campo.
  - Acceptance: l'email deve finire con `@example.com`, un dominio riservato agli esempi, così nessuno lascia un indirizzo vero. Non parte nessuna email.
  - Acceptance: un'email già registrata viene rifiutata.
  - Acceptance: confermo l'email con un codice, come per l'accesso; poi sono entrato e il carrello è rimasto com'era.
- **US-8.** Come visitatore, voglio chiedere consiglio a un assistente, così trovo il progetto adatto.
  - Acceptance: l'assistente si apre da ogni pagina e propone solo progetti del catalogo, con nome, prezzo e collegamento.
  - Acceptance: non mette niente nel carrello, non applica codici e non paga; se glielo chiedo, dice dove farlo.
  - Acceptance: se il modello non è configurato o non risponde, l'assistente lo dice e il resto del negozio funziona.
- **US-9.** Come cliente, voglio chiedere all'assistente dei miei ordini, così non devo cercarli.
  - Acceptance: se sono entrato, risponde su stato, contenuto e totale dei miei ordini, con gli stessi importi della pagina dell'ordine.
  - Acceptance: vede solo gli ordini di chi è entrato. Chi è lo stabilisce la sessione, mai il testo della conversazione; l'ordine di un'altra persona risponde come un ordine che non esiste.
  - Acceptance: se non sono entrato, mi invita a entrare e non dice niente di nessun ordine.
  - Acceptance: una conversazione la legge solo chi l'ha iniziata, e riparte da zero quando entro o esco.

## Agent authority

L'assistente del negozio non paga e non cambia niente. Anche l'agente del browser di chi visita può usare le pagine, con i limiti qui sotto (deciso il 30 dicembre 2026).

Gli agenti sono tre, con permessi diversi:

- **L'assistente del negozio** (eve) ha solo strumenti di lettura: cercare progetti e leggere gli ordini di chi è entrato.
- **L'agente del browser di chi visita** usa la pagina attraverso il bridge di UI SDK e WebMCP, con i permessi qui sotto. Oggi quasi nessun browser lo ha.
- **Un agente esterno via MCP** (per esempio Claude Code) cerca solo nel catalogo, che è pubblico. Non vede ordini.

| Action | An agent may | The sentence a person sees |
|---|---|---|
| cercare e leggere il catalogo | alone | — |
| cambiare il carrello o il codice sconto (solo agente del browser) | alone | — |
| segnare e togliere un preferito (solo agente del browser) | alone | — |
| pubblicare, modificare o eliminare una recensione (solo agente del browser; scelto dagli agenti il 29 dicembre 2026: esce con il nome della persona) | **ask first** | "Pubblica la recensione di <progetto> con il nome <nome>." / "Elimina la tua recensione di <progetto>." |
| pagare (solo agente del browser) | **ask first** | "Paga <totale> con la carta di prova e conferma l'ordine." |
| creare un account (solo agente del browser) | **ask first** | "Crea un account per <email>." |
| leggere il codice di accesso e il numero di carta | **never** — nascosti all'agente | — |

## Regole sugli importi

- I prezzi sono in euro, IVA inclusa, e si conservano in centesimi interi.
- Riga = prezzo di una copia × copie. Subtotale = somma delle righe.
- Lo sconto è una percentuale del subtotale, arrotondata una volta sola al centesimo più vicino (il mezzo centesimo si arrotonda per eccesso).
- Totale = subtotale − sconto. Non ci sono spese di spedizione, perché si comprano solo file.

## Post-MVP

- **US-6.** Come visitatore, voglio cercare un progetto per nome, così lo trovo subito. Prevista per la 1.1.0.
  - Acceptance: la ricerca filtra il catalogo per nome, senza distinguere le maiuscole; senza risultati mostra un messaggio.
  - Acceptance: cambiando lingua con una ricerca aperta ritrovo gli stessi progetti: la ricerca guarda i nomi in italiano e in inglese. (Deciso il 28 dicembre 2026, #105.)

- **US-10.** Come visitatore, voglio segnare i progetti che mi piacciono, così li ritrovo senza cercarli. Prevista per la 1.2.0.
  - Acceptance: ogni progetto, nel catalogo e nella ricerca, ha un cuore. Premendolo il progetto entra nei preferiti e il cuore si riempie; premendolo di nuovo ne esce.
  - Acceptance: la pagina «Preferiti» mostra i progetti segnati, dall'ultimo aggiunto, con prezzo e pulsante per il carrello. Si apre dall'intestazione su computer e dal catalogo su telefono.
  - Acceptance: senza preferiti la pagina mostra un messaggio e il collegamento al catalogo.
  - Acceptance: funziona senza account. I preferiti restano su quel browser per un anno dall'ultima modifica, anche dopo l'accesso, e uscendo si svuotano come il carrello. (Dove si conservano l'ha deciso chi mantiene il progetto il 29 dicembre 2026, #94: nessun obbligo di entrare e nessuna tabella nuova. La durata di un anno l'hanno scelta gli agenti.)
  - Acceptance: un progetto non più in vendita non compare tra i preferiti e non si conta.

- **US-11.** Come cliente, voglio recensire i progetti che ho comprato, così chi visita sa come si stampano prima di comprarli. Prevista per la 1.2.0. (Regole e schermate decise da chi mantiene il progetto il 29 dicembre 2026; dove è scritto «scelto dagli agenti», no.)
  - Acceptance: recensisce un progetto solo chi l'ha comprato, con una recensione sola per progetto, anche se l'ha comprato più volte. Chi non è entrato è invitato a entrare; chi è entrato e non l'ha comprato legge perché non può.
  - Acceptance: una recensione ha un voto da 1 a 5 stelle, obbligatorio, e un commento facoltativo di 500 caratteri al massimo. Se qualcosa manca o è troppo lungo, il messaggio sta accanto al campo.
  - Acceptance: compare subito, senza approvazione, con il nome dell'account e la data. La legge chiunque, anche chi non è entrato.
  - Acceptance: chi l'ha scritta la modifica o la elimina quando vuole; nessun altro può farlo. Prima di eliminarla una domanda chiede conferma, e modificandola resta la data della prima pubblicazione. (Conferma e data scelte dagli agenti.)
  - Acceptance: se la sessione finisce mentre scrivo, un messaggio dice che la recensione non è stata pubblicata; quando rientro ritrovo stelle e commento, solo in quella scheda del browser e solo con lo stesso account; premendo «Esci» in quella scheda si cancellano. Vale anche per una modifica; un'eliminazione dice di non essere avvenuta. (Deciso da chi mantiene il progetto il 30 dicembre 2026, #209; modifica, eliminazione e «Esci»: scelto dagli agenti.)
  - Acceptance: nel catalogo, nella ricerca e nei preferiti un progetto recensito mostra il voto medio, con un decimale al massimo, e il numero di recensioni; da lì si apre la pagina delle sue recensioni, dalla più recente. Un progetto senza recensioni non mostra niente.
  - Acceptance: dal dettaglio di un ordine si apre la pagina delle recensioni di ogni progetto comprato, per scrivere la propria o rivederla. Un progetto non più in vendita non ha né il collegamento né la pagina. (I progetti tolti dalla vendita: scelto dagli agenti.)

- **US-12.** Come visitatore, voglio ordinare il catalogo per prezzo o per voto, così trovo prima il progetto che fa per me. Prevista per la 1.2.0. (Regole e schermate decise da chi mantiene il progetto il 29 dicembre 2026.)
  - Acceptance: sopra i progetti «Ordina per» offre quattro scelte: «Vetrina», cioè l'ordine del negozio, da cui si parte; «Prezzo più basso»; «Prezzo più alto»; «Voto più alto». Quella in uso si riconosce.
  - Acceptance: con «Voto più alto» conta il voto medio che si legge sulla scheda, con un decimale; a parità di voto viene prima il progetto con più recensioni. I progetti senza recensioni vanno in fondo, nell'ordine della vetrina.
  - Acceptance: a parità di prezzo, o di voto e numero di recensioni, vale l'ordine della vetrina.
  - Acceptance: l'ordine vale anche nella ricerca. Resta quando cerco, cambio lingua, ricarico o condivido l'indirizzo; il negozio non lo ricorda alla visita dopo. Un indirizzo con un ordine che non esiste mostra la vetrina.
  - Acceptance: la pagina «Preferiti» non cambia: resta dall'ultimo aggiunto.

- **US-13.** Come cliente, voglio ricomprare un ordine già fatto, così ritrovo gli stessi progetti nel carrello senza cercarli. Prevista per la 1.3.0. (L'idea e le copie che si sommano le ha approvate chi mantiene il progetto il 30 dicembre 2026; dove è scritto «scelto dagli agenti», no.)
  - Acceptance: nel dettaglio di un ordine «Ricompra» mette nel carrello tutti i suoi progetti ancora in vendita, con le stesse copie, e apre il carrello. Le copie si sommano a quelle già presenti.
  - Acceptance: valgono i prezzi di oggi, non quelli dell'ordine. Il codice sconto dell'ordine non torna; quello già nel carrello resta. (Il codice: scelto dagli agenti.)
  - Acceptance: nel carrello un avviso dice da quale ordine arrivano i progetti e nomina quelli non più in vendita, che non sono stati aggiunti.
  - Acceptance: un progetto non supera le 99 copie: si ferma lì e l'avviso lo nomina. (Scelto dagli agenti: è il limite che il carrello ha già.)
  - Acceptance: se nessun progetto dell'ordine è ancora in vendita, al posto del pulsante una frase lo spiega. (Scelto dagli agenti.)
  - Acceptance: si ricompra solo un ordine proprio; quello di un'altra persona risulta inesistente. «Ricompra» non paga niente: si passa sempre dal carrello e dal pagamento.

- **US-14.** Come visitatore, voglio che l'assistente tenga conto delle recensioni, così scelgo anche in base a chi ha già stampato. Prevista per la 1.3.0. (L'idea, e il fatto che i commenti non si riportano, li ha approvati chi mantiene il progetto il 30 dicembre 2026; dove è scritto «scelto dagli agenti», no.)
  - Acceptance: quando l'assistente parla di un progetto recensito dice il voto medio e il numero di recensioni, uguali a quelli del catalogo. Se non ha recensioni non dice niente.
  - Acceptance: a «qual è il più apprezzato?» risponde con il progetto che il catalogo mette primo per «Voto più alto». Se nessun progetto ha recensioni lo dice, e non ne inventa uno. (A parità vale la regola di US-12: scelto dagli agenti.)
  - Acceptance: non riporta i commenti né i nomi di chi li ha scritti: i suoi strumenti non glieli danno. Per leggerli rimanda al progetto.
  - Acceptance: la scheda del progetto nella conversazione mostra il voto medio e il numero di recensioni. (Scelto dagli agenti.)
  - Acceptance: vale in italiano e in inglese. Anche un agente esterno, che cerca nel catalogo via MCP, legge voto medio e numero: sono già pubblici. (Scelto dagli agenti.)

- **US-15.** Come visitatore, voglio una pagina per ogni progetto, così lo guardo bene prima di comprarlo e posso condividerne l'indirizzo. Prevista per la 1.3.0. (Una pagina sola, con le recensioni dentro, l'ha scelta chi mantiene il progetto il 30 dicembre 2026; dove è scritto «scelto dagli agenti», no.)
  - Acceptance: ogni progetto in vendita ha un indirizzo suo, che si apre senza entrare. La pagina mostra disegno, nome, descrizione, tempo di stampa, prezzo di una copia, il cuore dei preferiti, il pulsante per il carrello e le recensioni.
  - Acceptance: prende il posto della pagina delle recensioni. Tutte le regole di US-11 restano, e i vecchi indirizzi delle recensioni portano alla pagina nuova.
  - Acceptance: si apre dal disegno e dal nome nel catalogo, nella ricerca e nei preferiti, e dalla scheda che mostra l'assistente. Il voto medio e i collegamenti dell'ordine la aprono alle recensioni. (I punti da cui si apre: scelto dagli agenti.)
  - Acceptance: il pulsante aggiunge una copia, con gli stessi avvisi del catalogo. Da «Aggiungi» si resta sulla pagina. (Scelto dagli agenti.)
  - Acceptance: un progetto non più in vendita, o che non esiste, mostra «Pagina non trovata», come oggi.
  - Acceptance: non ci sono dati nuovi: materiale, misure e difficoltà restano fuori.
- **US-16.** Come visitatore, voglio filtrare il catalogo per tempo di stampa, così trovo che cosa posso stampare nel tempo che ho. Prevista per la 1.4.0. (Le quattro funzioni dello sprint 3 le ha approvate chi mantiene il progetto il 30 dicembre 2026; dove è scritto «scelto dagli agenti», no.)
  - Acceptance: sopra i progetti, accanto a «Ordina per», c'è «Tempo di stampa» con «Tutti», «Fino a 1 ora», «Fino a 3 ore» e «Più di 3 ore». «Fino a 3 ore» comprende anche i progetti da meno di un'ora; un progetto da 3 ore esatte sta in «Fino a 3 ore». (Le fasce: scelto dagli agenti.)
  - Acceptance: il filtro si somma alla ricerca e all'ordine, e resta quando cambio uno di questi, cambio lingua, ricarico o condivido l'indirizzo. Il negozio non lo ricorda alla visita dopo. Un indirizzo con una fascia che non esiste mostra tutti i progetti. (Scelto dagli agenti.)
  - Acceptance: il titolo del catalogo, e nella ricerca la frase sotto il campo, dicono quanti progetti si vedono. Se non ce n'è nessuno, una frase lo dice e un collegamento toglie il filtro.
- **US-17.** Come visitatore, voglio condividere un progetto con un pulsante, così lo mando a chi potrebbe volerlo. Prevista per la 1.4.0.
  - Acceptance: nella pagina di un progetto su un telefono o un tablet «Condividi» apre la condivisione del dispositivo. Su un computer, o dove la condivisione non c'è, copia l'indirizzo e lo dice. Se nemmeno la copia riesce, mostra l'indirizzo da copiare a mano. Chi chiude la condivisione senza inviare non vede errori. (Scelto dagli agenti.)
  - Acceptance: l'indirizzo condiviso è quello del progetto nella lingua della pagina, senza altro.
  - Acceptance: chi riceve il collegamento vede in anteprima il disegno, il nome e il prezzo. (Scelto dagli agenti.)
  - Acceptance: le condivisioni non si contano, come dicono i Non-goals.
- **US-18.** Come visitatore, voglio vedere che cosa ha comprato anche chi ha comprato un progetto, così scopro progetti che stanno bene insieme. Prevista per la 1.4.0.
  - Acceptance: nella pagina di un progetto, sotto le recensioni, «Chi ha comprato questo ha comprato anche» mostra fino a tre progetti in vendita, con disegno, nome e prezzo. Ognuno porta alla sua pagina.
  - Acceptance: un progetto compare solo se almeno tre persone diverse hanno comprato tutti e due, anche in ordini separati. Prima viene quello comprato insieme da più persone; a pari numero vale l'ordine della vetrina. Se nessuno ci arriva, il riquadro non c'è. (Il numero tre: scelto dagli agenti. Serve anche a non far capire che cosa ha comprato una persona sola.)
  - Acceptance: la pagina non dice quante persone, né chi. L'assistente e gli agenti esterni non ricevono questo dato. (Scelto dagli agenti.)
- **US-19.** Come visitatore, voglio vedere progetti simili a quello che guardo, così trovo un'alternativa senza tornare al catalogo. Prevista per la 1.4.0.
  - Acceptance: ogni progetto ha una o più etichette: casa, scrivania, decorazione, gioco, meccanica. Le etichette degli otto progetti di oggi sono: Vaso a spirale e Paralume a coste, casa e decorazione; Portapenne esagonale, casa e scrivania; Razzo da scrivania, scrivania, decorazione e gioco; Torre degli scacchi e Trottola, gioco; Ingranaggio a sedici denti e Manopola zigrinata, meccanica. (L'elenco e l'assegnazione: scelto dagli agenti.)
  - Acceptance: in fondo alla pagina di un progetto «Progetti simili» ne mostra fino a tre con almeno un'etichetta in comune. Prima chi ha più etichette in comune; a pari numero chi è più vicino per tempo di stampa e prezzo, che contano uguale e si misurano in proporzione (il doppio del tempo pesa come il doppio del prezzo); poi l'ordine della vetrina. (Come si misura: scelto dagli agenti.) Senza nessuno simile il riquadro non c'è.
  - Acceptance: un progetto che è già in «Chi ha comprato questo ha comprato anche» non si ripete qui. Le etichette non si vedono nella pagina. (Scelto dagli agenti.)
  - Acceptance: la somiglianza si calcola in un punto solo del codice, così si può sostituire senza toccare la pagina.
- **US-20.** Come visitatore, voglio tornare al catalogo come l'avevo lasciato, così non rifaccio filtro e ricerca per ogni progetto che guardo. Prevista per la 1.5.0. (Le due funzioni dello sprint 4 le ha approvate chi mantiene il progetto il 30 dicembre 2026; dove è scritto «scelto dagli agenti», no.)
  - Acceptance: «Torna al catalogo», nella pagina di un progetto, riporta a filtro, ricerca e ordine dell'ultimo catalogo visto in quella scheda del browser, vicino al progetto quando è nell'elenco.
  - Acceptance: vale anche dopo essere passati da un progetto a un altro, e dopo aver cambiato lingua o ricaricato la pagina. (Scelto dagli agenti.)
  - Acceptance: chi non ha ancora visto il catalogo in quella scheda, per esempio perché arriva da un collegamento condiviso, torna al catalogo intero. Lo stesso dove il browser non lascia ricordare niente. (Scelto dagli agenti.)
  - Acceptance: l'indirizzo del progetto resta senza altro, come dice US-17, e il negozio non ricorda la scelta alla visita dopo, come dice US-16.
- **US-21.** Come visitatore, voglio chiedere all'assistente progetti simili a uno, così trovo un'alternativa parlando. Prevista per la 1.5.0.
  - Acceptance: a «Hai qualcosa di simile al Vaso a spirale?» l'assistente dice i nomi dei progetti simili, fino a tre, e mostra la scheda di ognuno. Valgono etichette e ordine di US-19, con lo stesso calcolo. (Le schede di tutti: scelto dagli agenti.)
  - Acceptance: l'assistente non dice e non riceve che cosa hanno comprato gli altri. Per questo il suo elenco non toglie i progetti che la pagina mostra già in «Chi ha comprato questo ha comprato anche». (Scelto dagli agenti.)
  - Acceptance: con un tempo massimo («simile al Vaso, in meno di due ore») propone solo i progetti che ci stanno. Se non ne resta nessuno lo dice. (Scelto dagli agenti.)
  - Acceptance: se la domanda non nomina un progetto in vendita, chiede a quale. (Scelto dagli agenti.)
  - Acceptance: vale in italiano e in inglese. Anche un agente esterno, che cerca nel catalogo via MCP, può chiedere i progetti simili: sono già pubblici. (Scelto dagli agenti.)
- **US-22.** Come cliente, voglio sapere se ho già comprato il progetto che guardo, così non lo ricompro per sbaglio. Prevista per la 1.6.0. (Le tre funzioni dello sprint 5 le ha approvate chi mantiene il progetto il 30 dicembre 2026, con le risposte proposte; dove è scritto «scelto dagli agenti», no.)
  - Acceptance: nella pagina di un progetto, vicino al pulsante per il carrello, chi è entrato e l'ha comprato legge «L'hai già comprato», con il collegamento all'ordine da cui scaricare i file.
  - Acceptance: si può ricomprare lo stesso, perché si paga per copia: pulsante e prezzo non cambiano.
  - Acceptance: con più ordini il collegamento porta al più recente. (Scelto dagli agenti.)
  - Acceptance: chi non è entrato, o non l'ha comprato, non vede niente. Conta solo quello che ha comprato quella persona.
  - Acceptance: vale solo nella pagina del progetto; catalogo, ricerca, preferiti e assistente non cambiano. (Scelto dagli agenti.)
- **US-23.** Come visitatore, voglio chiedere all'assistente un'alternativa che costa meno, così trovo un progetto simile per la spesa che ho in mente. Prevista per la 1.6.0.
  - Acceptance: a «Hai qualcosa di simile al Vaso a spirale, ma più economico?» l'assistente propone solo i progetti simili che costano meno del Vaso, nell'ordine di US-19. Se non ce ne sono lo dice.
  - Acceptance: vale anche con un prezzo: «simile al Vaso, sotto i 3 euro». «Sotto» e «meno di» lasciano fuori il prezzo esatto, «al massimo» e «fino a» lo comprendono. (Il prezzo esatto: scelto dagli agenti.)
  - Acceptance: un numero senza unità, come «sotto i 3», può essere un prezzo o un tempo: l'assistente chiede se sono euro o ore di stampa, e poi continua con la risposta. Con i centesimi («2,45»), o se il resto della domanda lo dice («che costi meno di 3»), non lo chiede. (Scelto dagli agenti, #275.)
  - Acceptance: vale anche «qualcosa di più economico del Vaso» e, dopo un elenco di progetti simili, «e più economico?» o «e in meno di 3 ore?», che continuano da quell'elenco. (Scelto dagli agenti, #281 e #282.)
  - Acceptance: si somma al tempo massimo di US-21. Un progetto con lo stesso prezzo non costa meno. (Scelto dagli agenti.)
  - Acceptance: contano i prezzi di una copia del catalogo, senza sconti. (Scelto dagli agenti.)
  - Acceptance: vale in italiano e in inglese. Anche un agente esterno, che cerca nel catalogo via MCP, può indicare un prezzo massimo. (Scelto dagli agenti.)
- **US-24.** Come visitatore, voglio mettere nel carrello tutti i miei preferiti insieme, così non li aggiungo uno alla volta. Prevista per la 1.6.0.
  - Acceptance: nella pagina «Preferiti» un pulsante aggiunge al carrello una copia di ogni progetto segnato.
  - Acceptance: i progetti già nel carrello non si aggiungono di nuovo: le loro copie restano quelle.
  - Acceptance: dopo si apre il carrello, dove un avviso dice quanti progetti sono stati aggiunti e quanti c'erano già. (Scelto dagli agenti: «Ricompra» fa lo stesso.)
  - Acceptance: se un preferito è uscito dalla vendita mentre la pagina era aperta, l'avviso dice quale non è stato aggiunto. Se non ne resta nessuno, lo dice la pagina dei preferiti. (Scelto dagli agenti, #283.)
  - Acceptance: il pulsante c'è da due preferiti in su. Quando sono già tutti nel carrello, al suo posto una frase lo dice, con il collegamento al carrello. (Scelto dagli agenti.)
  - Acceptance: funziona senza account. I preferiti restano segnati e il codice sconto nel carrello resta. (Scelto dagli agenti.)

- **US-25.** Come cliente, voglio vedere in una pagina tutti i file che ho comprato, così li scarico senza ricordarmi in quale ordine stavano. Prevista per la 1.7.0. (Le tre idee dello sprint 6 le ha approvate chi mantiene il progetto il 1 gennaio 2027; dove è scritto «scelto dagli agenti», no.)
  - Acceptance: «I miei file» mostra ogni progetto comprato una volta sola, anche se sta in più ordini, dal comprato più di recente. (L'ordine: scelto dagli agenti.)
  - Acceptance: di ogni progetto si leggono il nome e il totale delle copie comprate in tutti gli ordini, e «Scarica» dà il file.
  - Acceptance: se il progetto sta in più ordini, «Scarica» dà il file dell'ordine più recente, e accanto ci sono i collegamenti agli altri ordini. Il file resta quello di oggi, con il suo ordine e le copie di quell'ordine. (Scelto dagli agenti.)
  - Acceptance: ci sono anche i progetti non più in vendita.
  - Acceptance: si vede solo quello che ha comprato chi è entrato. Chi non è entrato passa dall'accesso e torna qui.
  - Acceptance: senza acquisti un messaggio lo dice, con il collegamento al catalogo. (Scelto dagli agenti.)
  - Acceptance: si apre da «I miei ordini»; il dettaglio dell'ordine non cambia. (Scelto dagli agenti.)
  - Acceptance: il disegno della pagina, su computer e telefono, lo approva chi mantiene il progetto prima del codice.

## Non-goals

- Pagamenti veri, dati di carte vere, email, resi.
- Oggetti stampati, spedizioni, caricamento di progetti da parte degli utenti, anteprima 3D.
- Password, email vere e recupero dell'account.
- Un assistente che compra, cambia il carrello o apre richieste di aiuto.
- Gestione dei contenuti e misurazione dell'uso.
- Pannello di amministrazione, magazzino, approvazione delle recensioni.

## Scope rules

- **A new feature enters the MVP when**: una delle dieci casistiche del brief non si può provare senza (proposta)
- **Not before launch, whatever the evidence**: un pagamento vero, dati di persone reali
- **Who decides**: chi mantiene il progetto

## Technical constraints

- Git flow e GitHub come tracker; la CI esegue i test a ogni pull request (dal brief).
- L'app si avvia con un comando, con il database in un file locale. L'unico servizio esterno possibile è il modello dell'assistente, e il negozio funziona anche senza.
- L'assistente è un agente eve dentro la stessa app, non un'app a parte. Richiede Node 24 o successivo.
- L'assistente usa un modello finto con risposte fisse, nell'app e in CI, mentre strumenti, permessi e dati sono quelli veri. Nessuna chiave.
- Solo web, app singola (deciso il 28 dicembre 2026).
- Componenti di ui-agent, basati su UI SDK e installati con la CLI di shadcn.
- Next.js 16 con App Router, next-intl in italiano e inglese, moduli secondo la skill `forms`.

- Accesso senza password, con codice e passkey (deciso il 28 dicembre 2026). Usa Better Auth, con i componenti `emailOTP` e `passkey`: nessun servizio esterno.
- La casella di prova permette a chiunque di entrare in qualsiasi account: va bene solo perché tutti i dati sono inventati.
- In CI le passkey si provano con l'autenticatore virtuale di Playwright, senza un dispositivo vero.

> Assumed: SQLite locale — perché il brief chiede qualcosa di semplice e senza servizi veri.

## Open questions

- Nessuna aperta sull'assistente: la prima versione usa un modello finto con risposte fisse, senza chiave né costi (deciso il 28 dicembre 2026). Un modello vero si collega più avanti; da quel momento i messaggi scritti all'assistente arrivano al suo fornitore.

## Scope changes

| Date | Request | Decision | Evidence / reason | Decided by |
|---|---|---|---|---|
| 2026-12-29 | Preferiti (#94) | add | Richiesta di un cliente; serve anche a provare il flusso con una funzione nuova. Non contraddice i Non-goals e non sposta altro lavoro | chi mantiene il progetto |
| 2026-12-29 | Recensioni sui progetti (#182) | add | Serve a provare feature-build su una funzione vera. Era tra i Non-goals: tolta di proposito. Non sposta altro lavoro | chi mantiene il progetto |
| 2026-12-29 | Ordinare il catalogo per prezzo o voto (#187) | add | Usa il voto delle recensioni appena arrivate e riprova feature-build dopo le correzioni. Non contraddice i Non-goals e non sposta altro lavoro | chi mantiene il progetto |
| 2026-12-30 | Ricomprare un ordine (#196) | add | Approvata tra le idee dopo lo Sprint 1: chi finisce le copie oggi deve ricercare ogni progetto. Non contraddice i Non-goals e non sposta altro lavoro | chi mantiene il progetto |
| 2026-12-30 | L'assistente tiene conto delle recensioni (#196) | add | Approvata tra le idee dopo lo Sprint 1: le recensioni ci sono e l'assistente non le conosce. Può solo leggere, come prima. Non sposta altro lavoro | chi mantiene il progetto |
| 2026-12-30 | Una pagina per ogni progetto (#196) | add | Approvata tra le idee dopo lo Sprint 1. Tra tre strade scelta una pagina sola, recensioni comprese; scartate la stessa pagina con dati di stampa nuovi e il solo pulsante per condividere. Non contraddice i Non-goals e non sposta altro lavoro | chi mantiene il progetto |
| 2026-12-30 | Filtro per tempo di stampa (#217) | add | Approvata tra le idee dopo lo Sprint 2: oggi solo l'assistente risponde a «che cosa stampo in un'ora?». Non contraddice i Non-goals e non sposta altro lavoro | chi mantiene il progetto |
| 2026-12-30 | Condividere un progetto (#217) | add | Approvata tra le idee dopo lo Sprint 2: ogni progetto ha un indirizzo suo. Senza conteggi, che i Non-goals escludono | chi mantiene il progetto |
| 2026-12-30 | «Chi ha comprato questo ha comprato anche» (#217) | add | Approvata tra le idee dopo lo Sprint 2, a condizione che si veda solo con abbastanza ordini. Non contraddice i Non-goals | chi mantiene il progetto |
| 2026-12-30 | Progetti simili (#217) | add | Chiesta da chi mantiene il progetto insieme alla precedente: funziona anche con pochi ordini. Si parte dalle etichette | chi mantiene il progetto |
| 2026-12-30 | Progetti simili con un modello AI (#217) | defer | Con 8 progetti non si può capire se consiglia meglio delle etichette. Un modello trasformerebbe nome, descrizione ed etichette in numeri quando si aggiunge un progetto, e la pagina leggerebbe una lista già pronta. Da riparlarne verso i 50 progetti: è una stima | chi mantiene il progetto |
| 2026-12-30 | Tornare al catalogo come lo si era lasciato (#217) | add | Approvata tra le idee dopo lo Sprint 3: con il filtro nuovo, tornando indietro si perde la scelta. Non contraddice i Non-goals e non sposta altro lavoro | chi mantiene il progetto |
| 2026-12-30 | L'assistente propone progetti simili (#217) | add | Approvata tra le idee dopo lo Sprint 3: la somiglianza c'è già e l'assistente non la conosce. Può solo leggere, come prima | chi mantiene il progetto |
| 2026-12-30 | Sfogliare il catalogo per tipo (#217) | defer | Tra le idee dopo lo Sprint 3, non scelta: con otto progetti serve poco. Le etichette ci sono già | chi mantiene il progetto |
| 2026-12-30 | Dire che un progetto è già stato comprato (#249) | add | Approvata tra le idee dopo lo Sprint 4: si torna spesso sulle pagine dei progetti e niente avvisa. Si può ricomprare lo stesso. Non contraddice i Non-goals e non sposta altro lavoro | chi mantiene il progetto |
| 2026-12-30 | Un'alternativa che costa meno, chiesta all'assistente (#249) | add | Approvata tra le idee dopo lo Sprint 4: oggi l'assistente ignora la richiesta e propone per primo un progetto che costa di più. Può solo leggere, come prima | chi mantiene il progetto |
| 2026-12-30 | Tutti i preferiti nel carrello (#249) | add | Approvata tra le idee dopo lo Sprint 4: il carrello sa già aggiungere più progetti insieme. Quelli già nel carrello non si aggiungono di nuovo | chi mantiene il progetto |
| 2027-01-01 | Tutti i file comprati in una pagina (#298) | add | Approvata tra le idee dopo lo Sprint 5: oggi i file si scaricano aprendo un ordine alla volta. Non contraddice i Non-goals e non sposta altro lavoro | chi mantiene il progetto |
| 2027-01-01 | Domande di prova dell'assistente nel repository (#298) | add | Approvata tra le idee dopo lo Sprint 5: viene dalla retrospettiva, l'elenco sta solo sulla macchina di un agente. Nel negozio non cambia niente | chi mantiene il progetto |
| 2027-01-01 | Limite di tempo allo scaricamento del browser nella CI (#298) | add | Approvata tra le idee dopo lo Sprint 5: viene dalla retrospettiva dello Sprint 4, nella #240 il controllo è rimasto fermo 15 minuti | chi mantiene il progetto |
