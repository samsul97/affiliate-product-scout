import { describe, expect, it, vi } from 'vitest'
import { createShortlist, pickVaried } from '../src/pipeline/create-shortlist'
import { createBrief } from '../src/report/brief'
import { shortlistToCsv, shortlistToMarkdown } from '../src/report/shortlist'
import { scoreProduct } from '../src/scoring/score'
import { createCsvSource } from '../src/sources/csv'
import { config, createProduct, now } from './helpers'

const source = createCsvSource('examples/data')

describe('createShortlist', () => {
  it('picks the right products from the example data and explains the rest', async () => {
    const { products, rejected, productCount } = await createShortlist(source, config, now)
    expect(productCount).toBe(7)
    expect(products.map(({ id }) => id).toSorted()).toEqual([
      'desk-oak',
      'drawer-bamboo',
      'drawer-clear',
    ])
    expect(Object.fromEntries(rejected.map(({ id, reason }) => [id, reason]))).toEqual({
      'desk-mini': 'rating 4.2 is below 4.5',
      'desk-pro': 'price 139 is outside 5 to 80',
      'drawer-new': 'has no rating yet',
      'desk-white': '50% of 6 recent reviews complain about the product',
    })
  })

  it('collects reviews only for products that could make the list', async () => {
    const findReviews = vi.fn(source.findReviews)
    await createShortlist({ ...source, findReviews }, config, now)
    expect(findReviews).toHaveBeenCalledOnce()
    expect(findReviews.mock.calls[0]?.[0]).toHaveLength(4)
  })
})

describe('spare products', () => {
  const desks = [1, 2, 3].map((rank) =>
    createProduct({ id: `desk-${rank}`, rank, searchTerm: 'folding desk' }),
  )
  const reviewsFor = (badIds: string[]) =>
    desks.flatMap(({ id }) =>
      Array.from({ length: 6 }, (_, index) => ({
        id: `${id}-${index}`,
        productId: id,
        rating: badIds.includes(id) ? 1 : 5,
        text: badIds.includes(id) ? 'Arrived broken' : 'Sturdy',
        createdAt: null,
      })),
    )
  const shortlistWith = (badIds: string[]) =>
    createShortlist(
      {
        ...source,
        findProducts: () => Promise.resolve(desks),
        findReviews: () => Promise.resolve(reviewsFor(badIds)),
      },
      config,
      now,
    )

  it('replaces a product that fails its reviews with the next one for the same term', async () => {
    const { products } = await shortlistWith(['desk-1'])
    expect(products.map(({ id }) => id)).toEqual(['desk-2', 'desk-3'])
  })

  it('explains why a good product is missing from the list', async () => {
    const { products, rejected } = await shortlistWith([])
    expect(products.map(({ id }) => id)).toEqual(['desk-1', 'desk-2'])
    expect(rejected.map(({ id }) => id)).toEqual(['desk-3'])
    expect(rejected[0]?.reason).toContain('better products took the available places')
  })
})

describe('commission', () => {
  it('uses the real rate when it is known, and says when it is an estimate', async () => {
    const findCommissionRates = () => Promise.resolve(new Map([['desk-oak', 0.1]]))
    const shortlist = await createShortlist({ ...source, findCommissionRates }, config, now)
    const report = shortlistToMarkdown(shortlist, 'USD')
    expect(report).toContain('commission $5.90 (10%)')
    expect(report).toContain('commission $1.20 (estimate)')
  })
})

describe('pickVaried', () => {
  it('limits how many products share a search term', () => {
    const products = [1, 2, 3].map((rank) =>
      scoreProduct(createProduct({ id: `desk-${rank}`, rank }), undefined, config),
    )
    expect(pickVaried(products, 10, 2).map(({ id }) => id)).toEqual(['desk-1', 'desk-2'])
  })
})

describe('reports', () => {
  it('shows complaints and reasons in the report, and leaves room for links in the table', async () => {
    const shortlist = await createShortlist(source, config, now)
    const report = shortlistToMarkdown(shortlist, 'USD')
    expect(report).toContain('size: 1 of 6 reviews')
    expect(report).toContain('Mini Lap Desk: rating 4.2 is below 4.5')
    expect(shortlistToCsv(shortlist).split('\n')[0]).toContain('affiliateUrl')
  })

  it('turns complaints into points the script must answer', async () => {
    const { products } = await createShortlist(source, config, now)
    const desk = products.find(({ id }) => id === 'desk-oak')
    if (!desk) throw new Error('The example desk is missing.')
    const brief = createBrief(desk, 'USD')
    expect(brief).toContain('tell viewers to measure first')
    expect(brief).toContain('Do not say or suggest that you own or tried it')
  })
})
