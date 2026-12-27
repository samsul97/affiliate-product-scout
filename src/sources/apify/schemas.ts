import { z } from 'zod'

const id = z.union([z.string(), z.number()]).transform(String)
const optionalNumber = z.number().nullish()

export const productRow = z.object({
  type: z.literal('product'),
  itemId: id,
  shopId: id,
  title: z.string(),
  url: z.string(),
  searchTerm: z.string(),
  position: z.number(),
  price: z.number(),
  rating: optionalNumber,
  ratingCount: optionalNumber,
  shopName: z.string().nullish(),
  shopRating: optionalNumber,
  shopRatingCount: optionalNumber,
  imageUrl: z.string().nullish(),
})

export const reviewRow = z.object({
  reviewId: id,
  itemId: id,
  rating: z.coerce.number(),
  text: z.string().nullish(),
  createdAt: z.string().nullish(),
})

export const trendRow = z.object({
  searchTerm: z.string(),
  interestOverTime_timelineData: z
    .array(z.object({ value: z.array(z.number()), hasData: z.array(z.boolean()).optional() }))
    .default([]),
})

export const adRow = z.object({ adTitle: z.string() })

/** Actors mix notices into their results, so rows of another shape are skipped. */
export const keepValid = <Schema extends z.ZodType>(rows: unknown[], schema: Schema) =>
  rows.flatMap((row): z.infer<Schema>[] => {
    const result = schema.safeParse(row)
    return result.success ? [result.data] : []
  })
