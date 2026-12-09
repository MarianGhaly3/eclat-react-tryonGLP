// Pure cart maths: no React in here, so it is easy to read and to test.

export const FREE_SHIPPING_AT = 60
export const SHIPPING_PRICE = { standard: 6, express: 14 }

export const PROMOS = {
  ECLAT10: { type: 'percent', value: 10, label: '10% off your order' },
  FREESHIP: { type: 'shipping', label: 'Free shipping' },
}

/**
 * Work out every number shown in the bag and at checkout.
 * @param subtotal    cartTotal from react-use-cart
 * @param count       totalItems from react-use-cart
 * @param promoCode   "ECLAT10" | "FREESHIP" | null
 * @param method      "standard" | "express"
 */
export function calculateTotals(subtotal, count, promoCode, method = 'standard') {
  const promo = promoCode ? PROMOS[promoCode] : null
  const discount = promo?.type === 'percent' ? Math.round(subtotal * promo.value) / 100 : 0

  let shipping = 0
  if (subtotal > 0) {
    if (method === 'express') shipping = SHIPPING_PRICE.express
    else if (subtotal < FREE_SHIPPING_AT) shipping = SHIPPING_PRICE.standard
  }
  if (promo?.type === 'shipping' && method === 'standard') shipping = 0

  return {
    count,
    subtotal,
    discount,
    shipping,
    total: Math.max(0, subtotal - discount) + shipping,
    promoCode: promo ? promoCode : null,
    promo,
    remainingForFreeShipping: Math.max(0, FREE_SHIPPING_AT - subtotal),
    freeShippingProgress: Math.min(1, subtotal / FREE_SHIPPING_AT),
  }
}
