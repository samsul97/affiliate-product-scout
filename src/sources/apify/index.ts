import type { Config } from '../../config/schema'
import type { MarketSignal, Product, Review } from '../../domain/types'
import { UserError } from '../../errors'
import type { ProductSource } from '../types'
import type { ApifyClient } from './client'
import { adRow, keepValid, productRow, reviewRow, trendRow } from './schemas'

/** Community-built actors. Check their terms and pricing before you use them. */
const ACTORS = {
  shopee: 'lergassy~shopee-scraper',
  tiktokAds: 'datapeak~tiktok-creative-center',
  googleTrends: 'apify~google-trends-scraper',
}
/** A full run usually costs less than this. */
const REQUIRED_CREDIT_USD = 1
const AD_SAMPLE_SIZE = 30
const MIN_WORD_LENGTH = 4

/** Ads are matched on longer words only, because short ones match everything. */
export function countCompetingAds(searchTerm: string, adTitles: string[]): number {
  const words = searchTerm
    .toLowerCase()
    .split(' ')
    .filter((word) => word.length >= MIN_WORD_LENGTH)
  return adTitles.filter((title) => words.some((word) => title.toLowerCase().includes(word))).length
}

/** Live data from Shopee, Google Trends and the TikTok Creative Center, through Apify. */
export function createApifySource(client: ApifyClient, config: Config): ProductSource {
  const { country, productsPerTerm, requirements, reviews } = config

  const findProducts = async (searchTerms: string[]): Promise<Product[]> => {
    const credit = await client.remainingCredit()
    if (credit < REQUIRED_CREDIT_USD) {
      throw new UserError(`Apify has $${credit.toFixed(2)} left, and a run needs up to $1.00.`)
    }
    const rows = await client.run(ACTORS.shopee, {
      mode: 'search',
      country,
      searchTerms,
      maxItems: productsPerTerm,
      sortBy: 'sales',
      includeShopAndReviews: true,
      minPrice: requirements.minPrice,
      maxPrice: requirements.maxPrice,
    })
    return keepValid(rows, productRow).map((row) => ({
      id: row.itemId,
      title: row.title,
      url: row.url,
      searchTerm: row.searchTerm,
      rank: row.position,
      price: row.price,
      rating: row.rating || null,
      ratingCount: row.ratingCount ?? 0,
      shopName: row.shopName ?? '',
      shopRating: row.shopRating || null,
      shopRatingCount: row.shopRatingCount ?? 0,
      imageUrl: row.imageUrl ?? null,
      commissionRate: null,
    }))
  }

  const findSignals = async (searchTerms: string[]): Promise<MarketSignal[]> => {
    const [trendRows, adRows] = await Promise.all([
      client.run(ACTORS.googleTrends, { searchTerms, geo: country, timeRange: 'today 3-m' }),
      client.run(ACTORS.tiktokAds, {
        mode: 'topAds',
        region: country,
        period: '7',
        maxItems: AD_SAMPLE_SIZE,
      }),
    ])
    const trends = keepValid(trendRows, trendRow)
    const adTitles = keepValid(adRows, adRow).map(({ adTitle }) => adTitle)
    return searchTerms.map((searchTerm) => ({
      searchTerm,
      interest: (
        trends.find((trend) => trend.searchTerm === searchTerm)?.interestOverTime_timelineData ?? []
      )
        .filter(({ hasData }) => hasData?.[0] !== false)
        .flatMap(({ value }) => value.slice(0, 1)),
      competingAds: countCompetingAds(searchTerm, adTitles),
    }))
  }

  const findReviews = async (products: Product[]): Promise<Review[]> => {
    if (products.length === 0) return []
    const rows = await client.run(ACTORS.shopee, {
      mode: 'reviews',
      country,
      startUrls: products.map(({ url }) => ({ url })),
      maxReviews: reviews.perProduct,
      onlyWithText: true,
    })
    return keepValid(rows, reviewRow).map((row) => ({
      id: row.reviewId,
      productId: row.itemId,
      rating: row.rating,
      text: row.text ?? '',
      createdAt: row.createdAt ?? null,
    }))
  }

  return { findProducts, findSignals, findReviews }
}
