import fs from 'node:fs'
import path from 'node:path'
import { parse } from 'csv-parse/sync'
import { z } from 'zod'
import { UserError } from '../errors'
import type { ProductSource } from './types'

const emptyAsNull = <Schema extends z.ZodType>(schema: Schema) =>
  z.preprocess((value) => (value === '' ? null : value), schema.nullable())

const productRow = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  url: z.string(),
  searchTerm: z.string().min(1),
  rank: z.coerce.number().int().positive(),
  price: z.coerce.number().min(0),
  rating: emptyAsNull(z.coerce.number()),
  ratingCount: z.coerce.number().default(0),
  shopName: z.string().default(''),
  shopRating: emptyAsNull(z.coerce.number()),
  shopRatingCount: z.coerce.number().default(0),
  imageUrl: emptyAsNull(z.string()),
  commissionRate: emptyAsNull(z.coerce.number().min(0).max(1)).default(null),
})

const reviewRow = z.object({
  id: z.string().min(1),
  productId: z.string().min(1),
  rating: z.coerce.number().min(1).max(5),
  text: z.string(),
  createdAt: emptyAsNull(z.iso.date()),
})

function readCsv<Schema extends z.ZodType>(file: string, schema: Schema): z.infer<Schema>[] {
  if (!fs.existsSync(file)) throw new UserError(`There is no file at ${file}.`)
  const rows = parse(fs.readFileSync(file), { columns: true, skip_empty_lines: true, trim: true })
  return rows.map((row: unknown, index: number) => {
    const result = schema.safeParse(row)
    // The header is line 1, so the first row is line 2.
    if (!result.success) {
      throw new UserError(`${file}, line ${index + 2}:\n${z.prettifyError(result.error)}`)
    }
    return result.data
  })
}

/** Reads `products.csv` and `reviews.csv` from a folder. Works without any account. */
export function createCsvSource(directory: string): ProductSource {
  return {
    findProducts: async (searchTerms) =>
      readCsv(path.join(directory, 'products.csv'), productRow).filter(({ searchTerm }) =>
        searchTerms.includes(searchTerm),
      ),
    findSignals: async () => [],
    findReviews: async (products) => {
      const wanted = new Set(products.map(({ id }) => id))
      return readCsv(path.join(directory, 'reviews.csv'), reviewRow).filter(({ productId }) =>
        wanted.has(productId),
      )
    },
  }
}
