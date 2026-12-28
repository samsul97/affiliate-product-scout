import { loadConfig } from '../src/config/load'
import type { Product, Review } from '../src/domain/types'

export const config = loadConfig('config/default.json')
export const now = new Date('2026-06-30T00:00:00Z')

export const createProduct = (changes: Partial<Product> = {}): Product => ({
  id: 'desk',
  title: 'Folding Desk',
  url: 'https://example.com/desk',
  searchTerm: 'folding desk',
  rank: 1,
  price: 40,
  rating: 4.8,
  ratingCount: 1000,
  shopName: 'Example Home',
  shopRating: 4.9,
  shopRatingCount: 5000,
  imageUrl: 'https://example.com/desk.jpg',
  commissionRate: null,
  ...changes,
})

let nextId = 0
export const createReview = (
  rating: number,
  text: string,
  changes: Partial<Review> = {},
): Review => ({
  id: `review-${nextId++}`,
  productId: 'desk',
  rating,
  text,
  createdAt: '2026-06-15',
  ...changes,
})
