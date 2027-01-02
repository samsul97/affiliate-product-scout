import type { Config } from '../config/schema'
import type {
  Product,
  RejectedProduct,
  ScoredProduct,
  Shortlist,
  ShortlistedProduct,
} from '../domain/types'
import { findReviewRejection, summarizeReviews } from '../reviews/summarize'
import { vocabularies } from '../reviews/themes'
import { scoreProduct } from '../scoring/score'
import type { ProductSource } from '../sources/types'
import { findRejectionReason } from './requirements'

/** How many extra products per search term have their reviews read. */
const SPARES_PER_TERM = 2

const removeDuplicates = (products: Product[]) => [
  ...new Map(products.toReversed().map((product) => [product.id, product])).values(),
]

/** Takes the best products while keeping any single search term from dominating. */
export function pickVaried<T extends ScoredProduct>(
  products: T[],
  limit: number,
  maxPerTerm: number,
): T[] {
  const perTerm = new Map<string, number>()
  return products
    .toSorted((a, b) => b.score - a.score)
    .filter(({ searchTerm }) => {
      const count = (perTerm.get(searchTerm) ?? 0) + 1
      perTerm.set(searchTerm, count)
      return count <= maxPerTerm
    })
    .slice(0, limit)
}

/**
 * Requirements first, then the score, then reviews. Reviews come last because they are the most
 * expensive to collect, so only products that could make the list are read.
 */
export async function createShortlist(
  source: ProductSource,
  config: Config,
  now = new Date(),
): Promise<Shortlist> {
  const [found, signals] = await Promise.all([
    source.findProducts(config.searchTerms),
    source.findSignals(config.searchTerms),
  ])
  const products = removeDuplicates(found)
  const rejected: RejectedProduct[] = []
  const eligible = products.filter((product) => {
    const reason = findRejectionReason(product, config.requirements)
    if (reason) rejected.push({ id: product.id, title: product.title, reason })
    return !reason
  })

  const rates = await source.findCommissionRates?.(eligible)
  const scored = eligible.map((product) =>
    scoreProduct(
      { ...product, commissionRate: rates?.get(product.id) ?? product.commissionRate },
      signals.find(({ searchTerm }) => searchTerm === product.searchTerm),
      config,
    ),
  )

  const { size, spares, maxPerTerm } = config.shortlist
  // The limit per search term is loosened here and applied after the reviews. Otherwise a product
  // that fails its reviews could not be replaced by the next one for the same term.
  const candidates = pickVaried(scored, size + spares, maxPerTerm + SPARES_PER_TERM)
  const reviews = await source.findReviews(candidates)
  const accepted: ShortlistedProduct[] = []

  for (const candidate of candidates) {
    const summary = summarizeReviews(
      reviews.filter(({ productId }) => productId === candidate.id),
      {
        vocabulary: vocabularies[config.reviewLanguage],
        maxAgeDays: config.reviews.maxAgeDays,
        now,
      },
    )
    const reason = findReviewRejection(summary, config.reviews)
    if (reason) rejected.push({ id: candidate.id, title: candidate.title, reason })
    else accepted.push({ ...candidate, reviews: summary })
  }

  const shortlisted = pickVaried(accepted, size, maxPerTerm)
  for (const product of accepted) {
    if (shortlisted.includes(product)) continue
    rejected.push({
      id: product.id,
      title: product.title,
      reason: 'passed, but better products took the available places',
    })
  }

  return {
    createdAt: now.toISOString(),
    productCount: products.length,
    products: shortlisted,
    rejected,
  }
}
