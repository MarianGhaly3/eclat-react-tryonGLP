// Filtering and sorting for the Shop and Category pages.

export const MAX_PRICE = 200

export const SORT_OPTIONS = [
  { value: 'featured', label: 'Most popular' },
  { value: 'new', label: 'Newest' },
  { value: 'rating', label: 'Top rated' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
]

/** Colour dots in the filter panel. `match` decides which product colour names belong to each family. */
export const COLOR_FAMILIES = [
  { name: 'Gold', hex: '#D4AF6A', match: /gold/i },
  { name: 'Rose', hex: '#E9A3B4', match: /rose|pink|petal|blush/i },
  { name: 'Berry', hex: '#9E1F4B', match: /berry|cherry|rosewood/i },
  { name: 'Brown', hex: '#7A4A2A', match: /tortoise|brown/i },
  { name: 'Silver', hex: '#C9C9D1', match: /silver/i },
  { name: 'Peach', hex: '#F49A86', match: /peach/i },
  { name: 'Noir', hex: '#1E1A1C', match: /noir/i },
]

const sorters = {
  featured: (a, b) => b.reviewCount - a.reviewCount,
  new: (a, b) => Number(b.isNew) - Number(a.isNew) || b.reviewCount - a.reviewCount,
  rating: (a, b) => b.rating - a.rating,
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
}

const hasColorFamily = (product, familyName) => {
  const family = COLOR_FAMILIES.find((f) => f.name === familyName)
  return product.colors.some((color) => family.match.test(color.name))
}

/**
 * Apply the filters, then sort.
 * filters: { categories, subcategory, tryOnOnly, maxPrice, colors, query, sort }
 * Every filter is optional.
 */
export function filterProducts(products, filters, getCategory) {
  const {
    categories = [], subcategory = '', tryOnOnly = false,
    maxPrice = MAX_PRICE, colors = [], query = '', sort = 'featured',
  } = filters
  const search = query.trim().toLowerCase()

  return products
    .filter((p) => !categories.length || categories.includes(p.category))
    .filter((p) => !subcategory || p.subcategory === subcategory)
    .filter((p) => p.price <= maxPrice)
    .filter((p) => !tryOnOnly || p.tryOn)
    .filter((p) => !colors.length || colors.some((name) => hasColorFamily(p, name)))
    .filter((p) => !search || `${p.name} ${p.subcategory} ${getCategory(p.category).name}`.toLowerCase().includes(search))
    .sort(sorters[sort] || sorters.featured)
}

// A made-up "AI fit score" for the demo: better rated products score higher (about 88–98%).
export const fitScore = (product) => Math.round(88 + (product.rating - 4.4) * 20)

/** The picture of one colour of a product (falls back to the main picture when that colour has no picture of its own). */
export const colorImage = (product, colorName) =>
  product.colors.find((color) => color.name === colorName)?.image || product.image
