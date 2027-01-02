// Of all that can follow an address, only the page of the list of orders, once and in digits, the files bought, and the reviews of a project,
// also by their old address, which becomes the new one.
const PAGES = /^\/(cart|checkout|projects\/[a-z0-9-]+(#recensioni|\/reviews)|orders(\?page=0*[1-9]\d*|\/files|\/\d+(\/receipt)?)?)?$/

/** Where to go after signing in. Only pages of the shop: an address from a link could lead anywhere. */
export const safeDestination = (wanted: string | string[] | undefined) =>
  typeof wanted === 'string' && PAGES.test(wanted) ? wanted.replace(/\/reviews$/, '#recensioni') : '/'
