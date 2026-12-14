// Small formatting helpers used all over the app.

/** Prefix a file from /public (like "img/hero.webp") with the app base URL. */
export const asset = (path) => `${import.meta.env.BASE_URL}${path}`

/** 64 -> "$64", 19.2 -> "$19.20" */
export const money = (n) => '$' + (Number.isInteger(n) ? n : n.toFixed(2))

/** Percentage saved when a product is on sale (oldPrice -> price). */
export const discountPercent = (product) =>
  Math.round((1 - product.price / product.oldPrice) * 100)
