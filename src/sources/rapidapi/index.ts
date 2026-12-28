import { z } from 'zod'
import type { Product } from '../../domain/types'
import { UserError } from '../../errors'
import type { ProductSource } from '../types'

const HOST = 'shopee-e-commerce-live-affiliate-intelligence.p.rapidapi.com'
/** The most products one request accepts. Free plans count requests, not products. */
const BATCH_SIZE = 20

const responseSchema = z.object({
  items: z
    .array(
      z.object({
        item_id: z.union([z.string(), z.number()]).transform(String),
        commission: z.object({ total_rate_pct: z.number() }).nullish(),
      }),
    )
    .default([]),
})

const splitIntoBatches = <Item>(items: Item[], size: number) =>
  Array.from({ length: Math.ceil(items.length / size) }, (_, index) =>
    items.slice(index * size, (index + 1) * size),
  )

/** Looks up what Shopee really pays per product, through RapidAPI. */
export function createCommissionFinder(
  key: string,
  country: string,
  request: typeof fetch = fetch,
): NonNullable<ProductSource['findCommissionRates']> {
  const findBatch = async (products: Product[]) => {
    const response = await request(`https://${HOST}/v1/rapidapi/product/batch`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-rapidapi-host': HOST,
        'x-rapidapi-key': key,
      },
      body: JSON.stringify({
        country: country.toLowerCase(),
        urls: products.map(({ url }) => url),
      }),
    })
    if (response.status === 429) {
      throw new UserError('RapidAPI has no requests left this month. Remove RAPIDAPI_KEY to go on.')
    }
    if (!response.ok) throw new UserError(`RapidAPI refused the request (${response.status}).`)
    return responseSchema.parse(await response.json()).items
  }

  return async (products) => {
    const rates = new Map<string, number>()
    for (const batch of splitIntoBatches(products, BATCH_SIZE)) {
      for (const { item_id, commission } of await findBatch(batch)) {
        if (commission) rates.set(item_id, commission.total_rate_pct / 100)
      }
    }
    return rates
  }
}
