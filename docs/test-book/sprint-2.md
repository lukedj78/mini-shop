# Test book — sprint-2

Stage: draft
Scope: sprint

## Contents

- #197 — ricomprare un ordine
- #198 — l'assistente dice il voto dei progetti
- #199 — una pagina per ogni progetto
- Voto dei progetti per un agente esterno (MCP) (US-14) — not tested: non è una pagina, lo provano i test automatici
- Progetti non più in vendita (US-13, US-15) — not tested: dall'app non si toglie un progetto dalla vendita, lo provano i test automatici

## Cases

### ricomprare-somma — ricomprare con il carrello già iniziato

- **Must:** yes
- **From:** #197, US-13
- **Area:** cart
- **Given:** chi ha un ordine con il Vaso a spirale (2 copie) e la Trottola (1 copia) pagato con uno sconto; computer; nel carrello c'è già una Trottola
- **Steps:**
  1. Aprire l'ordine e premere «Ricompra»
  2. Togliere la Trottola
- **Expected:** si apre il carrello con 2 copie del Vaso e 2 della Trottola, ai prezzi del catalogo e senza sconto. L'avviso dice il numero dell'ordine e sparisce quando si toglie la Trottola. Non c'è un ordine nuovo

### ricomprare-massimo — ricomprare oltre 99 copie

- **Must:** no
- **From:** #197, US-13
- **Area:** cart
- **Given:** chi ha un ordine con 5 copie della Trottola; telefono; nel carrello ci sono già 97 Trottole
- **Steps:**
  1. Aprire l'ordine e premere «Ricompra»
- **Expected:** la Trottola è a 99 copie e l'avviso la nomina

### ricomprare-altrui — l'ordine di un'altra persona

- **Must:** yes
- **From:** #197, US-13
- **Area:** orders
- **Given:** due account, ognuno con un ordine; computer
- **Steps:**
  1. Con il primo account aprire l'indirizzo dell'ordine del secondo
  2. Uscire e aprire l'indirizzo del proprio ordine
- **Expected:** prima «Pagina non trovata», poi la pagina per entrare, e dopo l'accesso il proprio ordine

### assistente-voto — il voto nelle risposte dell'assistente

- **Must:** no
- **From:** #198, US-14
- **Area:** assistant
- **Given:** il Vaso a spirale ha due recensioni, da 5 e da 4 stelle, una con un commento; gli altri progetti nessuna; computer, sito in italiano
- **Steps:**
  1. Chiedere «Quanto costa il vaso?»
  2. Chiedere «Qual è il più apprezzato?»
  3. Chiedere «Quanto costa la trottola?»
  4. Ripetere la seconda domanda in inglese
- **Expected:** del Vaso dice 4,5 su 5 e 2 recensioni, come nel catalogo, anche nella scheda. È il Vaso il più apprezzato, anche in inglese. Della Trottola non dice niente sul voto. Non compaiono commenti né nomi

### assistente-senza-voti — nessun progetto recensito

- **Must:** no
- **From:** #198, US-14
- **Area:** assistant
- **Given:** negozio nuovo, senza recensioni; telefono
- **Steps:**
  1. Chiedere «Qual è il più apprezzato?»
- **Expected:** dice che nessun progetto ha ancora recensioni, senza sceglierne uno

### pagina-progetto — scegliere e comprare dalla pagina di un progetto

- **Must:** yes
- **From:** #199, US-15
- **Area:** catalog
- **Given:** chi visita, mai entrato; telefono; il Vaso a spirale ha una recensione
- **Steps:**
  1. Dal catalogo premere il disegno del Vaso
  2. Premere il cuore, poi «Aggiungi»
  3. Copiare l'indirizzo e aprirlo in un altro browser
- **Expected:** la pagina mostra disegno, nome, descrizione, tempo di stampa, prezzo e recensione. Il Vaso è nei preferiti e nel carrello, e si resta sulla pagina. L'indirizzo mostra la stessa pagina a chiunque

### pagina-recensione — recensire dalla pagina nuova

- **Must:** yes
- **From:** #199, US-15, US-11
- **Area:** catalog
- **Given:** chi ha comprato il Vaso a spirale e non l'ha recensito; computer
- **Steps:**
  1. Dall'ordine premere «Lascia una recensione»
  2. Pubblicare 4 stelle con un commento, modificarlo, poi eliminare la recensione
  3. Aprire `/projects/vaso-a-spirale/reviews`
- **Expected:** si arriva alle recensioni nella pagina del progetto; ogni passo si vede subito nell'elenco e nel voto; il vecchio indirizzo porta alla stessa pagina
