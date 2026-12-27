import type { Config } from '../config/schema'
import type { Complaint, Review, ReviewSummary } from '../domain/types'
import type { ComplaintVocabulary } from './themes'

const DAY = 24 * 60 * 60 * 1000
const LOW_RATING = 3
/** A flaw mentioned in a happy review still counts, but only half. */
const MINOR_COMPLAINT = 0.5

const matchThemes = (text: string, themes: Record<string, RegExp>) =>
  Object.keys(themes).filter((theme) => themes[theme]?.test(text))

function selectRecent(reviews: Review[], now: Date, maxAgeDays: number): Review[] {
  const oldest = now.getTime() - maxAgeDays * DAY
  const unique = new Map(reviews.map((review) => [review.id, review]))
  return [...unique.values()].filter(
    ({ createdAt }) => createdAt === null || Date.parse(createdAt) >= oldest,
  )
}

/** How strongly one review counts against the product: 0, 0.5 or 1. */
function complaintWeight(rating: number, productThemes: string[], serviceThemes: string[]): number {
  const isUnhappy = rating <= LOW_RATING
  if (productThemes.length > 0) return isUnhappy ? 1 : MINOR_COMPLAINT
  const onlyAboutService = serviceThemes.length > 0
  return isUnhappy && !onlyAboutService ? 1 : 0
}

function recordThemes(complaints: Map<string, Complaint>, themes: string[], date: string | null) {
  for (const theme of themes) {
    const complaint = complaints.get(theme) ?? { theme, count: 0, lastSeen: null }
    complaint.count += 1
    if (date && (!complaint.lastSeen || date > complaint.lastSeen)) complaint.lastSeen = date
    complaints.set(theme, complaint)
  }
}

/** Finds what recent buyers complain about and how often it is the product's fault. */
export function summarizeReviews(
  reviews: Review[],
  options: { vocabulary: ComplaintVocabulary; maxAgeDays: number; now: Date },
): ReviewSummary {
  const { vocabulary, maxAgeDays, now } = options
  const recent = selectRecent(reviews, now, maxAgeDays)
  const complaints = new Map<string, Complaint>()
  let weight = 0

  for (const { text, rating, createdAt } of recent) {
    const claims = text.replace(vocabulary.reassurance, ' ')
    const productThemes = matchThemes(claims, vocabulary.product)
    const serviceThemes = matchThemes(claims, vocabulary.service)
    weight += complaintWeight(rating, productThemes, serviceThemes)
    recordThemes(complaints, [...productThemes, ...serviceThemes], createdAt?.slice(0, 10) ?? null)
  }

  return {
    recentCount: recent.length,
    complaintRatio: recent.length > 0 ? Math.round((weight / recent.length) * 100) / 100 : 0,
    complaints: [...complaints.values()].sort((a, b) => b.count - a.count),
  }
}

export function findReviewRejection(
  summary: ReviewSummary,
  rules: Config['reviews'],
): string | null {
  if (summary.recentCount < rules.minCount) {
    return `only ${summary.recentCount} reviews in the last ${rules.maxAgeDays} days`
  }
  if (summary.complaintRatio > rules.maxComplaintRatio) {
    const percentage = Math.round(summary.complaintRatio * 100)
    return `${percentage}% of ${summary.recentCount} recent reviews complain about the product`
  }
  return null
}
