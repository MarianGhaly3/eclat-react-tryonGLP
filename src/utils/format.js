// Small formatting helpers used all over the app.

/** Prefix a file from /public (like "img/hero.webp") with the app base URL. */
export const asset = (path) => `${import.meta.env.BASE_URL}${path}`

/** 64 -> "$64", 19.2 -> "$19.20" */
export const money = (n) => '$' + (Number.isInteger(n) ? n : n.toFixed(2))

/** Percentage saved when a product is on sale (oldPrice -> price). */
export const discountPercent = (product) =>
  Math.round((1 - product.price / product.oldPrice) * 100)

/** "4242424242424242" -> "4242 4242 4242 4242" */
export const formatCardNumber = (value) =>
  value.replace(/\D/g, '').slice(0, 19).replace(/(.{4})/g, '$1 ').trim()

/** "1230" -> "12 / 30" */
export const formatExpiry = (value) => {
  const digits = value.replace(/\D/g, '').slice(0, 4)
  return digits.length >= 3 ? `${digits.slice(0, 2)} / ${digits.slice(2)}` : digits
}

/** Keep only digits, up to a max length (used for the CVC field). */
export const onlyDigits = (value, max = 4) => value.replace(/\D/g, '').slice(0, max)
