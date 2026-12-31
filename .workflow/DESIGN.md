---
version: alpha
name: Mini Shop
description: Un catalogo di progetti per la stampa 3D su carta calda, con gli oggetti fotografati al buio mentre lo strato in lavorazione è ancora incandescente.
colors:
  primary: "#141414"
  on-primary: "#FFFFFF"
  background: "#F6F4F2"
  surface: "#F6F4F2"
  surface-raised: "#FFFFFF"
  on-surface: "#141414"
  on-surface-muted: "#625F5C"
  muted: "#E4E3E2"
  outline: "#C9C6C3"
  outline-strong: "#141414"
  plate: "#141414"
  on-plate: "#FFFFFF"
  on-plate-muted: "#A3A09D"
  ember: "#E66F27"
  error: "#A3271C"
  error-container: "#F6E4E0"
  success: "#2B6243"
typography:
  display:
    fontFamily: Barlow
    fontSize: 88px
    fontWeight: 300
    lineHeight: 1
    letterSpacing: 0.01em
  heading-lg:
    fontFamily: Barlow
    fontSize: 44px
    fontWeight: 300
    lineHeight: 1.1
    letterSpacing: 0em
  heading:
    fontFamily: Barlow
    fontSize: 25px
    fontWeight: 400
    lineHeight: 1.2
    letterSpacing: 0em
  heading-sm:
    fontFamily: Barlow
    fontSize: 19px
    fontWeight: 400
    lineHeight: 1.3
    letterSpacing: 0em
  subheading:
    fontFamily: Barlow
    fontSize: 19px
    fontWeight: 400
    lineHeight: 1.45
    letterSpacing: 0em
  body:
    fontFamily: Barlow
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: 0em
  label:
    fontFamily: Barlow Condensed
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.33
    letterSpacing: 0.08em
  caption:
    fontFamily: Barlow
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.4
rounded:
  input: 3px
  small: 3px
  check: 3px
  card: 0px
  card-lg: 0px
  pill: 15px
spacing:
  xs: 5px
  sm: 8px
  md: 15px
  lg: 30px
  xl: 60px
  section-gap: 90px
  card-padding: 30px
  card-padding-sm: 19px
components:
  button-primary:
    backgroundColor: transparent
    textColor: "{colors.on-surface}"
    typography: "{typography.label}"
    rounded: "{rounded.small}"
    height: 44px
    padding: 0 19px
  input:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.on-surface}"
    typography: "{typography.body}"
    rounded: "{rounded.input}"
    height: 44px
    padding: 0 12px
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.card}"
    padding: 30px
  plate:
    backgroundColor: "{colors.plate}"
    textColor: "{colors.on-plate}"
    rounded: "{rounded.card}"
---

# Mini Shop

## Overview

Un catalogo che somiglia a un libro di disegno industriale: pagine color carta, tavole scure con un solo oggetto e didascalie strette in maiuscolo. L'interfaccia è quasi senza colore. L'unico accento, il brace, è lo strato appena depositato dalla stampante.

Il punto di partenza è lo stile «Superlative» di Refero (https://styles.refero.design/style/10ab6120-3d03-48ff-aebe-0b4910edc046). Restano proporzioni, bordi sottili e gerarchia; nome, logo, foto e caratteri originali non si usano.

## Colors

- **Carta (#F6F4F2)** è lo sfondo, **velo (#E4E3E2)** una superficie appena più scura.
- **Inchiostro (#141414)** è per testi, bordi e tavole scure.
- **Testo secondario (#625F5C):** il grigio dello stile originale (#8C8C8C) sulla carta si legge male, quindi qui è più scuro. Sulle tavole scure si usa #A3A09D.
- **Brace (#E66F27):** solo l'ultimo strato di un oggetto o il punto che segnala uno stato. Mai testo, pulsanti o sfondi.
- **Error (#A3271C)** e **success (#2B6243):** solo messaggi di esito, sempre con un testo.

Solo modalità chiara, con tavole scure dentro la pagina.

## Typography

Una famiglia in due larghezze, entrambe su Google Fonts: **Barlow** per titoli e testi, **Barlow Condensed** per le didascalie. I caratteri originali sono proprietari. I titoli grandi sono leggeri, mai in grassetto: contano la misura e lo spazio. Le didascalie sono in maiuscolo con spaziatura 0.08em e non superano poche parole. Gli importi usano cifre a larghezza fissa.

**Il testo segue il browser.** Le misure in px di questo documento sono quelle di chi non ha cambiato la dimensione del carattere nel browser (16 px). Nel codice le misure del testo sono in rem (16 px = 1rem) e la radice non ne fissa una propria, così il testo cresce e cala con la scelta di chi legge. Fino al doppio della misura solita (32) niente esce dallo schermo, neanche a 320 px: le righe e le scritte dei pulsanti vanno a capo, e una parola più larga dello schermo si spezza. Sul telefono il titolo grande non supera il 21% della larghezza, per quanto grande sia il testo, e non scende sotto i suoi 50 px; i titoli di pagina e di sezione non superano il 16% e non scendono sotto i loro 34 px, così le parole dei titoli restano intere. Spazi e bordi restano in px.

## Layout

La tavola di apertura occupa tutta la larghezza; il resto sta in 1200 px. Catalogo a quattro colonne da desktop, due su telefono, una dove lo schermo è largo meno di 15 rem, cioè su un telefono con il testo molto grande; lì anche nei gruppi di altri progetti il nome va sotto la tavola. Carrello e pagamento hanno il riepilogo a destra da desktop. Su telefono nel carrello sta sotto; nel pagamento sta sopra il modulo, così si vede che cosa si paga prima di scrivere la carta. Spazio di base 15 px tra gli elementi, 90 px tra le sezioni.

## Elevation & Depth

Nessuna ombra e nessuna sfumatura nell'interfaccia: le superfici si separano con il colore e con bordi di 1 px.

## Shapes

Tutto ad angolo vivo. Pulsanti e campi 3 px. Solo i contrassegni sono arrotondati, 15 px.

## Components

- **Button:** contorno di 1 px, fondo trasparente, testo in didascalia, alto 44 px. Al passaggio il bordo diventa di 2 px. Le azioni secondarie sono testo sottolineato.
- **Tavola:** fondo inchiostro, un oggetto solo, disegnato a strati visibili con l'ultimo in brace.
- **Progetto:** tavola, didascalia con il tempo di stampa, nome, descrizione, prezzo, pulsante. In alto a destra sulla tavola c'è il cuore dei preferiti: solo contorno, pieno quando il progetto è segnato, sempre in bianco e mai in brace.
- **Stelle:** voto da 1 a 5, piene in inchiostro e vuote con il solo contorno, mai in brace. Dove si vota il contorno vuoto è #625F5C, perché prima del voto è l'unica cosa che si vede; dove si legge è #C9C6C3. 28 px dove si vota, 20 px dove si legge; nel catalogo una sola stella da 18 px accanto al voto medio.
- **Recensioni:** elenco con un bordo sottile tra una e l'altra; la propria sta a destra in un riquadro velo largo 390 px, su telefono sopra l'elenco. Se la sessione finisce prima di pubblicare, nel riquadro dell'invito a entrare un avviso con il bordo rosso lo dice, sopra il testo.
- **Ordina per:** una riga di collegamenti in didascalia sopra i progetti, a 28 px l'uno dall'altro; quello in uso è in inchiostro con una sottolineatura di 2 px, gli altri in grigio. Su telefono l'etichetta sta sopra e i collegamenti vanno su due colonne, a 32 px.
- **Pagina di un progetto:** tavola a sinistra, alta 480 px, con il cuore in alto a destra; accanto, al centro in verticale, didascalia con il tempo di stampa, nome, descrizione, stelle con il voto, poi un bordo sottile, prezzo e pulsante. Sotto, le recensioni. Su telefono una colonna sola, con la tavola alta 300 px.
- **Tempo di stampa:** una riga di collegamenti come «Ordina per», subito sotto, con gli stessi caratteri e la stessa sottolineatura.
- **Già comprato:** nella pagina di un progetto, sotto il prezzo, una frase e il collegamento in inchiostro all'ordine; solo per chi l'ha comprato.
- **Condividi:** collegamento in inchiostro sotto il prezzo nella pagina di un progetto; quando l'indirizzo è copiato il testo diventa «Indirizzo copiato».
- **Altri progetti:** nella pagina di un progetto, sotto le recensioni, due gruppi con il titolo grande leggero: prima «Chi ha comprato questo ha comprato anche», poi «Progetti simili». Fino a tre schede in riga con tavola, nome e prezzo, senza pulsante. Su telefono scorrono una sotto l'altra, con la tavola piccola a sinistra.
- **Avviso di un ordine ricomprato:** in cima al carrello, riquadro con il bordo verde: il titolo dice da quale ordine arrivano i progetti, sotto, in inchiostro, una riga nomina quelli non più in vendita e una quelli fermi a 99 copie.
- **Tutti i preferiti nel carrello:** in «Preferiti» un pulsante sotto il titolo; quando sono già nel carrello, al suo posto una frase con un collegamento in inchiostro. Nel carrello l'avviso ha lo stesso riquadro di un ordine ricomprato.
- **Assistente:** pannello a destra da desktop, tutta la pagina su telefono. Le sue risposte sono testo semplice, quelle di chi scrive hanno il fondo velo. Quando lo schermo tiene meno di 30 righe di 1 rem, la nota sotto la casella passa in cima alla conversazione, che così ha più posto.

## Do's and Don'ts

- Usare il brace una volta sola per oggetto.
- Non usare grassetti nei titoli.
- Non scrivere paragrafi nel carattere stretto.
- Non arrotondare tavole, riquadri e immagini.
