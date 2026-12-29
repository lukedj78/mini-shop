// Of all that can follow an address, only the page of the list of orders, once and in digits.
const PAGES = /^\/(cart|checkout|projects\/[a-z0-9-]+\/reviews|orders(\?page=0*[1-9]\d*|\/\d+(\/receipt)?)?)?$/

/** Where to go after signing in. Only pages of the shop: an address from a link could lead anywhere. */
export const safeDestination = (wanted: string | string[] | undefined) => (typeof wanted === 'string' && PAGES.test(wanted) ? wanted : '/')
