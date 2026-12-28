import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import { countCompetingAds, createApifySource } from '../src/sources/apify'
import { createApifyClient, type ApifyClient } from '../src/sources/apify/client'
import { createCsvSource } from '../src/sources/csv'
import { createCommissionFinder } from '../src/sources/rapidapi'
import { config, createProduct } from './helpers'

const createClient = (rows: unknown[], credit = 5) => {
  const run = vi.fn<ApifyClient['run']>().mockResolvedValue(rows)
  return { run, remainingCredit: () => Promise.resolve(credit) }
}

describe('csv source', () => {
  it('points at the line that is wrong', async () => {
    const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'scout-'))
    fs.writeFileSync(
      path.join(directory, 'products.csv'),
      'id,title,url,searchTerm,rank,price,rating,shopRating,imageUrl\na,Desk,,desk,1,cheap,,,\n',
    )
    await expect(createCsvSource(directory).findProducts(['desk'])).rejects.toThrow(
      /line 2[^]*price/,
    )
    fs.rmSync(directory, { recursive: true })
  })
})

describe('apify source', () => {
  const row = {
    type: 'product',
    itemId: 1,
    shopId: 2,
    title: 'Desk',
    url: 'https://example.com',
    searchTerm: 'desk',
    position: 1,
    price: 10,
    rating: 0,
  }

  it('skips notices and treats a zero rating as unknown', async () => {
    const source = createApifySource(createClient([{ type: 'notice' }, row]), config)
    const products = await source.findProducts(['desk'])
    expect(products).toHaveLength(1)
    expect(products[0]).toMatchObject({ id: '1', rating: null, shopRating: null })
  })

  it('does not start a run without enough credit', async () => {
    const client = createClient([row], 0.2)
    await expect(createApifySource(client, config).findProducts(['desk'])).rejects.toThrow('$0.20')
    expect(client.run).not.toHaveBeenCalled()
  })

  it('does not pay for reviews when there is nothing to review', async () => {
    const client = createClient([])
    expect(await createApifySource(client, config).findReviews([])).toEqual([])
    expect(client.run).not.toHaveBeenCalled()
  })

  it('links reviews to their product', async () => {
    const client = createClient([{ reviewId: 9, itemId: 1, rating: '4', text: 'Good' }])
    const reviews = await createApifySource(client, config).findReviews([
      createProduct({ id: '1' }),
    ])
    expect(reviews[0]).toMatchObject({ id: '9', productId: '1', rating: 4, createdAt: null })
  })

  it('matches ads on meaningful words', () => {
    expect(countCompetingAds('mini desk lamp', ['Best LAMP ever', 'Mini car', 'Shoes'])).toBe(2)
  })
})

describe('apify client', () => {
  it('sends the token in a header, never in the address', async () => {
    const request = vi.fn<typeof fetch>().mockResolvedValue(Response.json([]))
    await createApifyClient('secret', request).run('someone~actor', {})
    const [url, init] = request.mock.calls[0] ?? []
    expect(String(url)).not.toContain('secret')
    expect(init?.headers).toMatchObject({ Authorization: 'Bearer secret' })
  })

  it('explains a refused request', async () => {
    const request = vi
      .fn<typeof fetch>()
      .mockResolvedValue(new Response('No access', { status: 403 }))
    await expect(createApifyClient('x', request).run('a', {})).rejects.toThrow('(403): No access')
  })
})

describe('commission finder', () => {
  const products = Array.from({ length: 21 }, (_, index) => createProduct({ id: String(index) }))

  it('asks for 20 products at a time and keeps only known rates', async () => {
    const request = vi.fn<typeof fetch>().mockImplementation(async () =>
      Response.json({
        items: [{ item_id: 3, commission: { total_rate_pct: 13 } }, { item_id: 4 }],
      }),
    )
    const rates = await createCommissionFinder('key', 'ID', request)(products)
    expect(request).toHaveBeenCalledTimes(2)
    expect([...rates]).toEqual([['3', 0.13]])
  })

  it('says so when the monthly quota is used up', async () => {
    const request = vi.fn<typeof fetch>().mockResolvedValue(new Response('', { status: 429 }))
    await expect(createCommissionFinder('key', 'ID', request)(products)).rejects.toThrow(
      'no requests left this month',
    )
  })
})
