# Mini Shop

## Overview

Mini Shop è un piccolo negozio online dimostrativo che vende progetti per stampanti 3D, come file da scaricare dopo l'acquisto. Ha catalogo, carrello, codici sconto, registrazione, accesso, storico ordini e un pagamento simulato. Un assistente aiuta a scegliere un progetto e risponde sui propri ordini. Serve a provare dal vivo il flusso di dev-flow, dalla segnalazione di un bug fino al merge. Tutti i dati sono inventati e nessun pagamento è reale.

## Audience

- **Chi mantiene il progetto e dev-flow**, per vedere le skill al lavoro su un'applicazione vera.
- **Gli agenti** che fanno triage, correzione e revisione: hanno bisogno di regole di prodotto scritte e di un'app facile da avviare.
- Il cliente del negozio è una persona immaginaria, che compra pochi progetti e paga con una carta di prova.

È una prova interna, non un prodotto da vendere (deciso il 28 dicembre 2026).

## Problem & current alternatives

Le skill di dev-flow si provano oggi con i loro test automatici, che non mostrano cosa succede quando un bug attraversa segnalazione, triage, correzione, revisione e pubblicazione.

## Value proposition

Un negozio abbastanza vero da avere bug credibili, e abbastanza piccolo da capirlo in pochi minuti.

## Success criteria

- La prima versione è pubblicata su `main` con tutti i test verdi in CI.
- Le dieci casistiche del brief si possono provare sull'app senza aggiungere altre funzioni.
- Un bug si può provare anche nell'assistente, non solo nelle pagine.
- dev-flow segue tutti i suoi passi e fa le domande giuste a chi mantiene il progetto.

## Out of scope

Vendere davvero: niente pagamenti, oggetti stampati, spedizioni, email o dati di persone reali.
