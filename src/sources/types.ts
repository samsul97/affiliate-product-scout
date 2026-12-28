import type { MarketSignal, Product, Review } from '../domain/types'

/** Where products come from. Implement this to support another marketplace. */
export interface ProductSource {
  findProducts: (searchTerms: string[]) => Promise<Product[]>
  /** May return an empty list when nothing is known about demand. */
  findSignals: (searchTerms: string[]) => Promise<MarketSignal[]>
  findReviews: (products: Product[]) => Promise<Review[]>
  /** Real commission rates by product id. Leave out products whose rate is unknown. */
  findCommissionRates?: (products: Product[]) => Promise<Map<string, number>>
}
