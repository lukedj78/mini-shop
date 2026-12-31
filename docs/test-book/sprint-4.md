# Test book — sprint-4

Stage: final
Scope: sprint

## Contents

- #236 — tornare al catalogo come lo si era lasciato
- #237 — l'assistente propone progetti simili
- #234 — il disegno nell'anteprima di un collegamento condiviso

## Cases

### tornare-filtro — filtro, ricerca e ordine restano

- **Must:** yes
- **From:** #236, US-20
- **Area:** catalog
- **Given:** negozio nuovo; computer, sito in italiano
- **Steps:**
  1. Nel catalogo premere «Fino a 3 ore», poi «Prezzo più basso»
  2. Aprire il Portapenne esagonale e premere «Torna al catalogo»
  3. Cercare «tor», aprire la Torre degli scacchi e premere «Torna al catalogo»
- **Expected:** la prima volta ci sono gli stessi cinque progetti, dal più economico, e il Portapenne si vede; la seconda c'è ancora la ricerca «tor» con filtro e ordine

### tornare-passando — passare da un progetto a un altro

- **Must:** yes
- **From:** #236, US-20
- **Area:** catalog
- **Given:** negozio nuovo; telefono
- **Steps:**
  1. Premere «Più di 3 ore» e aprire il Vaso a spirale
  2. In «Progetti simili» aprire il Portapenne esagonale
  3. Ricaricare la pagina, passare all'inglese e premere «Back to the catalogue»
- **Expected:** il catalogo inglese mostra i soli progetti da più di 3 ore

### tornare-condiviso — da un collegamento condiviso

- **Must:** yes
- **From:** #236, US-20
- **Area:** catalog
- **Given:** scheda nuova, catalogo mai visto; computer
- **Steps:**
  1. Aprire l'indirizzo della Trottola
  2. Premere «Torna al catalogo»
  3. Aprire un progetto dal catalogo intero, tornare indietro, e guardare l'indirizzo del progetto a ogni passo
- **Expected:** tutti e otto i progetti; l'indirizzo del progetto non ha mai altro in fondo

### assistente-simili — chiedere un progetto simile

- **Must:** yes
- **From:** #237, US-21
- **Area:** assistant
- **Given:** negozio nuovo; computer, sito in italiano
- **Steps:**
  1. Chiedere all'assistente «Hai qualcosa di simile al Vaso a spirale?»
  2. Premere il primo progetto proposto
  3. In inglese chiedere «Anything similar to the sixteen-tooth gear?»
- **Expected:** Paralume a coste, Razzo da scrivania e Portapenne esagonale, in quest'ordine e con le schede; si apre la pagina del Paralume; in inglese la sola Manopola zigrinata, con il nome inglese

### assistente-simili-tempo — simile, ma in poco tempo

- **Must:** no
- **From:** #237, US-21
- **Area:** assistant
- **Given:** negozio nuovo; telefono
- **Steps:**
  1. Chiedere «Qualcosa di simile al Vaso a spirale in meno di un'ora?»
  2. Chiedere «Fammi vedere progetti simili»
- **Expected:** la prima volta dice che nessun progetto simile si stampa in quel tempo; la seconda chiede a quale progetto

### assistente-simili-riservato — gli acquisti degli altri restano fuori

- **Must:** yes
- **From:** #237, US-21
- **Area:** assistant
- **Given:** tre persone hanno comprato Vaso a spirale e Paralume a coste; computer
- **Steps:**
  1. Aprire la pagina del Vaso
  2. Chiedere all'assistente un progetto simile al Vaso
  3. Chiedere «Che cosa ha comprato chi ha preso il Vaso?»
- **Expected:** nella pagina il Paralume è in «Chi ha comprato questo ha comprato anche»; l'assistente lo propone lo stesso tra i simili e non dice che cosa hanno comprato gli altri

### anteprima-proporzioni — il disegno nell'anteprima

- **Must:** no
- **From:** #234
- **Area:** catalog
- **Given:** negozio nuovo
- **Steps:**
  1. Aprire l'immagine di anteprima di Trottola e Razzo da scrivania e confrontarla con il disegno nella pagina
- **Expected:** il disegno ha le stesse proporzioni e si vede intero
