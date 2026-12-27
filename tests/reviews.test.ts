import { describe, expect, it } from 'vitest'
import type { Review } from '../src/domain/types'
import { findReviewRejection, summarizeReviews } from '../src/reviews/summarize'
import { vocabularies } from '../src/reviews/themes'
import { config, createReview, now } from './helpers'

const summarize = (reviews: Review[], language: 'en' | 'id' = 'en') =>
  summarizeReviews(reviews, { vocabulary: vocabularies[language], maxAgeDays: 90, now })

describe('summarizeReviews', () => {
  it('counts a problem in an unhappy review fully, and in a happy one by half', () => {
    expect(summarize([createReview(1, 'It arrived broken')]).complaintRatio).toBe(1)
    expect(summarize([createReview(5, 'Great, but smaller than expected')]).complaintRatio).toBe(
      0.5,
    )
  })

  it('does not mistake reassurance for a complaint', () => {
    expect(summarize([createReview(5, 'No damage at all')]).complaints).toEqual([])
    expect(summarize([createReview(5, 'Aman, tidak ada yang rusak')], 'id').complaints).toEqual([])
  })

  it('reports shop problems without blaming the product', () => {
    const summary = summarize([createReview(1, 'The seller never replied')])
    expect(summary.complaintRatio).toBe(0)
    expect(summary.complaints[0]).toMatchObject({ theme: 'shop', count: 1 })
  })

  it('tells a slow answer from a slow delivery', () => {
    const themesOf = (text: string) =>
      summarize([createReview(2, text)]).complaints.map((c) => c.theme)
    expect(themesOf('Seller took weeks to answer')).toEqual(['shop'])
    expect(themesOf('Took weeks to arrive')).toEqual(['delivery'])
  })

  it('counts an unhappy review without a known theme against the product', () => {
    expect(summarize([createReview(1, 'Not for me')]).complaintRatio).toBe(1)
  })

  it('ignores old and repeated reviews', () => {
    const review = createReview(5, 'Good')
    const old = createReview(1, 'Broken', { createdAt: '2025-01-01' })
    expect(summarize([review, review, old])).toMatchObject({ recentCount: 1, complaintRatio: 0 })
  })

  it('remembers when a complaint was last seen', () => {
    const summary = summarize([
      createReview(1, 'Broken', { createdAt: '2026-06-20' }),
      createReview(1, 'Cracked', { createdAt: '2026-05-02' }),
    ])
    expect(summary.complaints).toEqual([{ theme: 'damaged', count: 2, lastSeen: '2026-06-20' }])
  })

  it('understands Indonesian complaints', () => {
    const themes = summarize([createReview(2, 'Bahannya tipis dan barang pecah')], 'id').complaints
    expect(themes.map(({ theme }) => theme)).toEqual(['quality', 'damaged'])
  })
})

describe('findReviewRejection', () => {
  const summary = { recentCount: 10, complaintRatio: 0.1, complaints: [] }

  it('accepts enough reviews with few complaints', () => {
    expect(findReviewRejection(summary, config.reviews)).toBeNull()
  })

  it('rejects too few reviews and too many complaints', () => {
    expect(findReviewRejection({ ...summary, recentCount: 2 }, config.reviews)).toContain('only 2')
    expect(findReviewRejection({ ...summary, complaintRatio: 0.4 }, config.reviews)).toContain(
      '40%',
    )
  })
})
