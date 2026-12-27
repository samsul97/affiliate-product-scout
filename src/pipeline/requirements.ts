import type { Config } from '../config/schema'
import type { Product } from '../domain/types'

const wordsOf = (title: string) => ` ${title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ')} `

/** Whole words only, so blocking "vape" does not block "vaporizer lamp". */
const findBlockedWord = (title: string, blockedWords: string[]) => {
  const words = wordsOf(title)
  return blockedWords.find((blocked) => words.includes(wordsOf(blocked)))
}

/** Why a product should not be considered, or null when it meets every requirement. */
export function findRejectionReason(
  product: Product,
  requirements: Config['requirements'],
): string | null {
  const { minRating, minShopRating, minPrice, maxPrice, blockedWords } = requirements
  if (product.rating === null) return 'has no rating yet'
  if (product.rating < minRating) return `rating ${product.rating} is below ${minRating}`
  if (product.price < minPrice || product.price > maxPrice) {
    return `price ${product.price} is outside ${minPrice} to ${maxPrice}`
  }
  if (product.shopRating === null) return 'shop has no rating yet'
  if (product.shopRating < minShopRating) {
    return `shop rating ${product.shopRating} is below ${minShopRating}`
  }
  const blocked = findBlockedWord(product.title, blockedWords)
  if (blocked) return `sensitive category ("${blocked}")`
  if (!product.imageUrl) return 'has no picture'
  return null
}
