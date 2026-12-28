import type { Config } from '../config/schema'
import type { MarketSignal, Product, ScoreComponent, ScoredProduct } from '../domain/types'

const clamp = (value: number) => Math.min(1, Math.max(0, value))
/** 10,000 ratings earn the full score. Beyond that, more ratings say nothing new. */
const popularity = (count: number) => clamp(Math.log10(count + 1) / 4)
const average = (values: number[]) =>
  values.reduce((total, value) => total + value, 0) / values.length

const UNKNOWN = 0.5
const MIN_TREND_POINTS = 6
/** This many similar ads means the term is crowded. */
const CROWDED_AD_COUNT = 5

/** Compares the latest third of the period with the rest. Steady interest scores about 0.33. */
export function scoreTrend(interest: number[]): number {
  if (interest.length < MIN_TREND_POINTS) return UNKNOWN
  const split = Math.floor((interest.length * 2) / 3)
  const before = average(interest.slice(0, split))
  const growth = before > 0 ? average(interest.slice(split)) / before : 1
  return clamp((growth - 0.8) / 0.6)
}

export function scoreProduct(
  product: Product,
  signal: MarketSignal | undefined,
  { scoring, productsPerTerm }: Pick<Config, 'scoring' | 'productsPerTerm'>,
): ScoredProduct {
  const commission = product.price * (product.commissionRate ?? scoring.commissionRate)
  const position = clamp(1 - (product.rank - 1) / productsPerTerm)
  const shopQuality = clamp(((product.shopRating ?? 0) - 4.5) / 0.5)
  const components: Record<ScoreComponent, number> = {
    demand: 0.7 * position + 0.3 * popularity(product.ratingCount),
    commission: clamp(commission / scoring.commissionTarget),
    trend: signal ? scoreTrend(signal.interest) : UNKNOWN,
    openness: signal ? clamp(1 - signal.competingAds / CROWDED_AD_COUNT) : UNKNOWN,
    trust: 0.6 * shopQuality + 0.4 * popularity(product.shopRatingCount),
  }

  const names = Object.keys(components) as ScoreComponent[]
  const totalWeight = names.reduce((total, name) => total + scoring.weights[name], 0)
  const weighted = names.reduce(
    (total, name) => total + scoring.weights[name] * components[name],
    0,
  )
  const score = totalWeight > 0 ? Math.round((weighted / totalWeight) * 1000) / 10 : 0
  return { ...product, score, commission, components }
}
