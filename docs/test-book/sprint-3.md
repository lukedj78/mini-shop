# Test book — sprint-3

Stage: final
Scope: sprint

## Contents

- #224 — filtrare il catalogo per tempo di stampa
- #225 — condividere un progetto
- #226 — che cosa ha comprato anche chi ha comprato un progetto
- #227 — progetti simili
- Condivisione vera di un telefono (US-17) — not tested: il pannello è del telefono, lo provano i test automatici con uno finto

## Cases

### tempo-e-ricerca — filtro, ordine e ricerca insieme

- **Must:** yes
- **From:** #224, US-16
- **Area:** catalog
- **Given:** negozio nuovo; computer, sito in italiano
- **Steps:**
  1. Nel catalogo premere «Fino a 3 ore», poi «Prezzo più basso»
  2. Cercare «tor»
  3. Passare all'inglese e ricaricare la pagina
- **Expected:** prima cinque progetti (Trottola, Manopola, Torre, Ingranaggio, Portapenne) dal più economico; poi la sola Torre degli scacchi; in inglese filtro, ordine e ricerca sono gli stessi. Il titolo, e nella ricerca la frase sotto il campo, dicono quanti progetti si vedono

### tempo-limiti — le tre fasce

- **Must:** no
- **From:** #224, US-16
- **Area:** catalog
- **Given:** negozio nuovo; telefono
- **Steps:**
  1. Premere una per volta «Fino a 1 ora», «Fino a 3 ore», «Più di 3 ore» e «Tutti»
  2. Cambiare a mano la fascia nell'indirizzo con una parola qualunque
- **Expected:** 2, 5, 3 e 8 progetti; con la parola qualunque tutti e otto

### tempo-vuoto — nessun progetto nella fascia

- **Must:** yes
- **From:** #224, US-16
- **Area:** catalog
- **Given:** negozio nuovo; computer
- **Steps:**
  1. Cercare «vaso» e premere «Fino a 1 ora»
  2. Premere il collegamento che toglie il filtro
- **Expected:** una frase dice che non c'è nessun progetto; poi si vede il Vaso a spirale, e la ricerca è ancora «vaso»

### condividere-copia — copiare l'indirizzo dal computer

- **Must:** yes
- **From:** #225, US-17
- **Area:** catalog
- **Given:** chi visita, mai entrato; computer; pagina della Trottola aperta con `#recensioni` in fondo all'indirizzo, in inglese
- **Steps:**
  1. Premere «Share»
  2. Incollare l'indirizzo in un altro browser
- **Expected:** la pagina dice che l'indirizzo è copiato; quello incollato apre la Trottola in inglese, senza `#recensioni`

### condividere-negata — la copia non è permessa

- **Must:** no
- **From:** #225, US-17
- **Area:** catalog
- **Given:** browser che nega l'accesso agli appunti; computer
- **Steps:**
  1. Premere «Condividi»
- **Expected:** l'indirizzo del progetto si legge nella pagina e si può selezionare e copiare

### condividere-anteprima — l'anteprima del collegamento

- **Must:** no
- **From:** #225, US-17
- **Area:** catalog
- **Given:** negozio nuovo
- **Steps:**
  1. Aprire l'immagine e i dati di anteprima della pagina del Vaso a spirale, in italiano e in inglese
- **Expected:** disegno, nome e prezzo del Vaso, ognuno nella sua lingua

### comprato-anche-soglia — servono tre persone

- **Must:** yes
- **From:** #226, US-18
- **Area:** catalog
- **Given:** due persone hanno comprato Vaso a spirale e Trottola, una di loro due volte; computer
- **Steps:**
  1. Aprire la pagina del Vaso
  2. Con una terza persona comprare il Vaso, poi la Trottola in un altro ordine
  3. Ricaricare la pagina del Vaso e aprire quella della Trottola
- **Expected:** all'inizio il riquadro non c'è. Dopo, nella pagina del Vaso c'è la Trottola e in quella della Trottola il Vaso, senza dire quante persone né chi

### simili-etichette — progetti simili senza ordini

- **Must:** yes
- **From:** #227, US-19
- **Area:** catalog
- **Given:** negozio nuovo; telefono
- **Steps:**
  1. Aprire la pagina del Vaso a spirale
  2. Aprire quella dell'Ingranaggio a sedici denti
  3. Premere il progetto simile
- **Expected:** per il Vaso, nell'ordine, Paralume a coste, Razzo da scrivania e Portapenne esagonale; per l'Ingranaggio c'è solo la Manopola zigrinata, che si apre

### simili-senza-doppi — i due riquadri insieme

- **Must:** no
- **From:** #226, #227, US-19
- **Area:** catalog
- **Given:** tre persone hanno comprato Vaso a spirale e Paralume a coste; computer
- **Steps:**
  1. Aprire la pagina del Vaso
- **Expected:** il Paralume è in «Chi ha comprato questo ha comprato anche» e non in «Progetti simili», che mostra Razzo da scrivania e Portapenne esagonale
