import { z } from 'zod'

const share = z.number().min(0).max(1)
const weight = z.number().min(0)

export const configSchema = z.strictObject({
  searchTerms: z.array(z.string().min(1)).min(1),
  /** Two-letter market code, passed on to data sources. */
  country: z.string().length(2),
  currency: z.string().length(3),
  /** Which complaint vocabulary to use for reviews. */
  reviewLanguage: z.enum(['en', 'id']),
  productsPerTerm: z.number().int().positive(),
  shortlist: z.strictObject({
    size: z.number().int().positive(),
    /** Keeps one popular term from filling the whole list. */
    maxPerTerm: z.number().int().positive(),
    /** Extra candidates to review, because some will fail the review check. */
    spares: z.number().int().min(0),
  }),
  requirements: z.strictObject({
    minRating: z.number().min(0).max(5),
    minShopRating: z.number().min(0).max(5),
    minPrice: z.number().min(0),
    maxPrice: z.number().positive(),
    /** Titles containing any of these are skipped, such as medicine or gambling. */
    blockedWords: z.array(z.string().min(1)),
  }),
  reviews: z.strictObject({
    perProduct: z.number().int().positive(),
    /** Older reviews say little about what buyers receive today. */
    maxAgeDays: z.number().int().positive(),
    minCount: z.number().int().min(0),
    maxComplaintRatio: share,
  }),
  scoring: z.strictObject({
    weights: z.strictObject({
      demand: weight,
      commission: weight,
      trend: weight,
      openness: weight,
      trust: weight,
    }),
    /** Your best guess until real numbers arrive from the affiliate program. */
    commissionRate: share,
    /** Commission that earns the full score for that part. */
    commissionTarget: z.number().positive(),
  }),
})

export type Config = z.infer<typeof configSchema>
