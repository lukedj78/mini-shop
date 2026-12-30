Sprint 5 · P3 · Epic «Dopo la prima versione» · US-24. Rischio basso: usa il modo di aggiungere più progetti che ha già «Ricompra».

**Cosa fare:** aggiungere al carrello tutti i preferiti con un pulsante solo.
Riferimento: [tasks.md](https://github.com/lukedj78/mini-shop/blob/742517948566d21e62bf1ea1dcccfe9bd994a449/.workflow/tasks.md#L253)

## Cosa è stato deciso

La funzione l'ha approvata chi mantiene il progetto il 30 dicembre 2026 (#249). Dove è scritto «scelto dagli agenti», vale con l'unione della PR dei requisiti:

- nella pagina «Preferiti» un pulsante aggiunge al carrello una copia di ogni progetto segnato. ([PRD.md](https://github.com/lukedj78/mini-shop/blob/742517948566d21e62bf1ea1dcccfe9bd994a449/.workflow/PRD.md#L187))
- i progetti già nel carrello non si aggiungono di nuovo: le loro copie restano quelle. ([PRD.md](https://github.com/lukedj78/mini-shop/blob/742517948566d21e62bf1ea1dcccfe9bd994a449/.workflow/PRD.md#L188))
- dopo si apre il carrello, dove un avviso dice quanti progetti sono stati aggiunti e quanti c'erano già. (Scelto dagli agenti: «Ricompra» fa lo stesso.) ([PRD.md](https://github.com/lukedj78/mini-shop/blob/742517948566d21e62bf1ea1dcccfe9bd994a449/.workflow/PRD.md#L189))
- il pulsante c'è da due preferiti in su. Quando sono già tutti nel carrello, al suo posto una frase lo dice, con il collegamento al carrello. (Scelto dagli agenti.) ([PRD.md](https://github.com/lukedj78/mini-shop/blob/742517948566d21e62bf1ea1dcccfe9bd994a449/.workflow/PRD.md#L190))
- funziona senza account. I preferiti restano segnati e il codice sconto nel carrello resta. (Scelto dagli agenti.) ([PRD.md](https://github.com/lukedj78/mini-shop/blob/742517948566d21e62bf1ea1dcccfe9bd994a449/.workflow/PRD.md#L191))

## Criteri di accettazione

- [ ] Con tre preferiti e il carrello vuoto, il pulsante apre il carrello con una copia di ognuno e un avviso che dice quanti sono
- [ ] Un preferito già nel carrello con 4 copie resta a 4, e l'avviso dice che c'era già
- [ ] Con un preferito solo il pulsante non c'è; con tutti già nel carrello c'è la frase con il collegamento
- [ ] Un doppio tocco non aggiunge due copie
- [ ] Un preferito non più in vendita non si aggiunge
- [ ] Funziona senza account; preferiti e codice sconto restano
- [ ] Funziona da tastiera, a testo doppio e su telefono

## File probabilmente coinvolti

`app/[locale]/(shop)/favourites/`, `app/[locale]/(shop)/cart/`, `lib/shop/cart.ts`, `lib/server/cart.ts`, `messages/it.json`, `messages/en.json`, `e2e/`

## Dipendenze

Prima: la PR con i requisiti di US-24. Nessuna.

## Schermate coinvolte

«Preferiti» e A2 Carrello, su computer e telefono: [cartella](https://github.com/lukedj78/mini-shop/tree/742517948566d21e62bf1ea1dcccfe9bd994a449/docs/wireframes/png). Un pulsante sotto il titolo; l'avviso è quello di «Ricompra».

## Fatto per la verifica

- [ ] Criteri verificati e test verdi in CI
- [ ] Revisione indipendente del diff
- [ ] Testi in italiano e in inglese

Stima: 2 h, 1 punto. Fonti: PRD.md, tasks.md e screen-inventory.md.
