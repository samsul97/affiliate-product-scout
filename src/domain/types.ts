export interface Product {
  id: string
  title: string
  url: string
  /** The search term that found this product. */
  searchTerm: string
  /** Position in the best-seller list for that term. 1 is the best seller. */
  rank: number
  price: number
  rating: number | null
  ratingCount: number
  shopName: string
  shopRating: number | null
  shopRatingCount: number
  imageUrl: string | null
  /** Share of the price you earn, from 0 to 1. Null until the affiliate program confirms it. */
  commissionRate: number | null
}

export interface Review {
  id: string
  productId: string
  rating: number
  text: string
  /** ISO date. Missing when the marketplace does not show it. */
  createdAt: string | null
}

/** What is known about demand and competition for one search term. */
export interface MarketSignal {
  searchTerm: string
  /** Search interest over time, oldest first. */
  interest: number[]
  /** How many popular ads already cover this term. */
  competingAds: number
}

export type ScoreComponent = 'demand' | 'commission' | 'trend' | 'openness' | 'trust'

export interface ScoredProduct extends Product {
  /** 0 to 100. */
  score: number
  /** What you earn per sale, based on the real rate when it is known. */
  commission: number
  /** Each part from 0 to 1, so a score can always be explained. */
  components: Record<ScoreComponent, number>
}

export interface Complaint {
  theme: string
  count: number
  lastSeen: string | null
}

export interface ReviewSummary {
  recentCount: number
  /** Share of recent reviews that describe a problem with the product itself, from 0 to 1. */
  complaintRatio: number
  complaints: Complaint[]
}

export interface ShortlistedProduct extends ScoredProduct {
  reviews: ReviewSummary
}

export interface RejectedProduct {
  id: string
  title: string
  reason: string
}

export interface Shortlist {
  createdAt: string
  productCount: number
  products: ShortlistedProduct[]
  rejected: RejectedProduct[]
}
