# Test book — sprint-6

Stage: draft
Scope: sprint

## Contents

- #307 — tutti i file comprati in una pagina
- #308 — le domande di prova dell'assistente nel repository
- #309 — il limite di tempo del browser nei controlli — not tested: si verifica nella CI, non sull'app

## Cases

### file-comprati-tutti — ogni progetto una volta sola

- **Must:** yes
- **From:** #307, US-25
- **Area:** orders
- **Given:** negozio nuovo; computer, sito in italiano
- **Steps:**
  1. Entrare come Ada, che ha già comprato il Razzo da scrivania
  2. Comprare una copia del Razzo e due della Trottola con la carta di prova
  3. Da «I miei ordini» aprire «I miei file»
  4. Scaricare il file del Razzo, poi aprire l'altro ordine dal suo collegamento
- **Expected:** il Razzo compare una volta sola, con le copie dei due ordini sommate; il file scaricato riporta l'ordine appena fatto; il collegamento apre l'ordine 1001

### file-comprati-altri — i file degli altri non si vedono

- **Must:** yes
- **From:** #307, US-25
- **Area:** orders
- **Given:** negozio nuovo; telefono
- **Steps:**
  1. Senza entrare aprire l'indirizzo di «I miei file»
  2. Entrare come Ada dalla pagina di accesso che compare
  3. Copiare l'indirizzo di un file, premere «Esci» ed entrare come Grace
  4. Aprire «I miei file», poi l'indirizzo copiato
- **Expected:** dopo l'accesso si torna su «I miei file»; Grace vede solo i suoi progetti, e l'indirizzo copiato risponde come una pagina che non esiste

### file-comprati-nessuno — nessun acquisto

- **Must:** no
- **From:** #307, US-25
- **Area:** orders
- **Given:** un account appena creato; telefono, sito in inglese
- **Steps:**
  1. Aprire «I miei file»
  2. Premere il collegamento al catalogo
- **Expected:** un messaggio in inglese dice che non c'è ancora niente di comprato; il collegamento apre il catalogo

### domande-assistente-confronto — il confronto delle risposte

- **Must:** yes
- **From:** #308
- **Area:** assistant
- **Given:** il repository su un computer, senza nessuna chiave
- **Steps:**
  1. Lanciare il comando scritto in `AGENTS.md` su due versioni uguali
  2. Cambiare in una copia una parola che l'assistente riconosce, e lanciarlo di nuovo
- **Expected:** la prima volta zero differenze; la seconda elenca solo le domande la cui risposta è cambiata, con la risposta di prima e quella di dopo
