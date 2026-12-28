# tool-read-orders — the `read_orders` tool

Reads the orders of whoever is signed in, all of them or one by number. Nobody else's order is ever returned, and a visitor gets none.

## Sub-features

- `orders-mine` the last one and one by number
- `orders-other` someone else's: the same answer as for a number that does not exist
- `orders-visitor` signed out

## How to get to it (user POV)

- The assistant's panel, from `Assistente` in the header of every page

## Driving it with `drive.mjs`

Preconditions:

- as in `US-9` of `verify-web`

- **As a customer.** Follow `US-9` of `verify-web`, which drives this tool through the panel. The amounts equal those on `/orders`.
- **As a visitor.** The same question without `signIn()`. The panel says `Per parlarti dei tuoi ordini devo sapere chi sei.` and shows no amount.

## Gotchas

- It takes the person from the session, never from its input: a name or an email in the question changes nothing.
