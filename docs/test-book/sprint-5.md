# Test book — sprint-5

Stage: final
Scope: sprint

## Contents

- #265 — «L'hai già comprato» nella pagina di un progetto
- #266 — un'alternativa che costa meno, chiesta all'assistente
- #267 — tutti i preferiti nel carrello

## Cases

### gia-comprato-ordine — si legge e porta all'ordine

- **Must:** yes
- **From:** #265, US-22
- **Area:** catalog
- **Given:** negozio nuovo; computer, sito in italiano
- **Steps:**
  1. Entrare come Ada e aprire la pagina del Razzo da scrivania
  2. Premere il collegamento all'ordine vicino a «L'hai già comprato»
  3. Tornare al Razzo, premere «Aggiungi» e pagare con la carta di prova
  4. Riaprire la pagina del Razzo e premere di nuovo il collegamento
- **Expected:** la prima volta si apre l'ordine 1001, con il file da scaricare; il Razzo si ricompra allo stesso prezzo; la seconda volta si apre l'ordine nuovo

### gia-comprato-altri — gli acquisti degli altri non si vedono

- **Must:** yes
- **From:** #265, US-22
- **Area:** catalog
- **Given:** negozio nuovo; telefono
- **Steps:**
  1. Senza entrare aprire il Razzo da scrivania e il Vaso a spirale
  2. Entrare come Ada e aprire il Vaso a spirale, che ha comprato Grace
  3. Aprire il Razzo da scrivania, premere «Esci» e riaprirlo
- **Expected:** «L'hai già comprato» compare solo sul Razzo, e solo mentre Ada è entrata

### assistente-piu-economico — simile, ma più economico

- **Must:** yes
- **From:** #266, US-23
- **Area:** assistant
- **Given:** negozio nuovo; computer, sito in italiano
- **Steps:**
  1. Chiedere «Hai qualcosa di simile al Vaso a spirale, ma più economico?»
  2. Chiedere «Qualcosa di simile alla Trottola, ma più economico?»
  3. In inglese chiedere «Anything like the spiral vase but cheaper?»
- **Expected:** Razzo da scrivania e Portapenne esagonale, senza il Paralume a coste; per la Trottola dice che non ce ne sono; in inglese gli stessi due progetti della prima domanda, con i nomi inglesi

### assistente-sotto-prezzo — simile, sotto un prezzo

- **Must:** no
- **From:** #266, US-23
- **Area:** assistant
- **Given:** negozio nuovo; telefono
- **Steps:**
  1. Chiedere «Qualcosa di simile al Vaso a spirale sotto i 2,45 euro?»
  2. Chiedere «Qualcosa di simile al Vaso a spirale, al massimo 2,45 euro?»
  3. Chiedere «Qualcosa di simile al Vaso a spirale sotto i 3 euro e in meno di tre ore?»
- **Expected:** il solo Razzo da scrivania; Razzo e Portapenne esagonale; il solo Portapenne esagonale

### preferiti-tutti — tutti i preferiti nel carrello

- **Must:** yes
- **From:** #267, US-24
- **Area:** cart
- **Given:** negozio nuovo, senza entrare; computer, sito in italiano
- **Steps:**
  1. Mettere nel carrello 4 copie della Trottola
  2. Segnare come preferiti Trottola, Razzo da scrivania e Vaso a spirale
  3. In «Preferiti» premere il pulsante che li aggiunge tutti, due volte di seguito
  4. Tornare in «Preferiti»
- **Expected:** il carrello ha 4 Trottole, un Razzo e un Vaso, e un avviso dice che due sono stati aggiunti e uno c'era già; in «Preferiti» ci sono ancora i tre progetti e, al posto del pulsante, una frase dice che sono già nel carrello

### preferiti-uno — un preferito solo, e il codice sconto

- **Must:** no
- **From:** #267, US-24
- **Area:** cart
- **Given:** negozio nuovo; telefono; un codice sconto valido nel carrello
- **Steps:**
  1. Segnare un solo preferito e aprire «Preferiti»
  2. Segnarne un secondo e premere il pulsante che li aggiunge tutti
- **Expected:** con un preferito il pulsante non c'è; con due sì, e nel carrello il codice sconto è ancora applicato
