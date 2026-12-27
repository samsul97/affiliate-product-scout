import { describe, expect, it } from 'vitest'
import { scoreProduct, scoreTrend } from '../src/scoring/score'
import { config, createProduct } from './helpers'

describe('scoreTrend', () => {
  it('ranks rising interest above steady and falling interest', () => {
    const rising = scoreTrend([10, 10, 10, 10, 20, 20])
    const steady = scoreTrend([10, 10, 10, 10, 10, 10])
    const falling = scoreTrend([20, 20, 20, 20, 5, 5])
    expect(rising).toBeGreaterThan(steady)
    expect(steady).toBeGreaterThan(falling)
  })

  it('stays neutral without enough data', () => {
    expect(scoreTrend([1, 2])).toBe(0.5)
  })
})

describe('scoreProduct', () => {
  it('prefers a better seller', () => {
    const first = scoreProduct(createProduct({ rank: 1 }), undefined, config)
    const last = scoreProduct(createProduct({ rank: 30 }), undefined, config)
    expect(first.score).toBeGreaterThan(last.score)
  })

  it('lowers the score when many ads already cover the term', () => {
    const signal = { searchTerm: 'folding desk', interest: [] }
    const open = scoreProduct(createProduct(), { ...signal, competingAds: 0 }, config)
    const crowded = scoreProduct(createProduct(), { ...signal, competingAds: 9 }, config)
    expect(open.score).toBeGreaterThan(crowded.score)
  })

  it('keeps every part between 0 and 1', () => {
    const extreme = createProduct({ price: 9999, rank: 500, ratingCount: 1e9, shopRating: null })
    for (const value of Object.values(scoreProduct(extreme, undefined, config).components)) {
      expect(value).toBeGreaterThanOrEqual(0)
      expect(value).toBeLessThanOrEqual(1)
    }
  })
})
