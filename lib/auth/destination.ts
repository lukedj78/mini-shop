const PAGES = /^\/(cart|checkout|orders(\/\d+(\/receipt)?)?)?$/

/** Where to go after signing in. Only pages of the shop: an address from a link could lead anywhere. */
export const safeDestination = (wanted: string | string[] | undefined) => (typeof wanted === 'string' && PAGES.test(wanted) ? wanted : '/')
