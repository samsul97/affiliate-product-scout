import { describe, expect, it } from 'vitest'
import { findRejectionReason } from '../src/pipeline/requirements'
import { config, createProduct } from './helpers'

const check = (changes: Parameters<typeof createProduct>[0]) =>
  findRejectionReason(createProduct(changes), config.requirements)

describe('findRejectionReason', () => {
  it('accepts a product that meets every requirement', () => {
    expect(check({})).toBeNull()
  })

  it.each([
    [{ rating: null }, 'no rating'],
    [{ rating: 4.1 }, 'rating 4.1'],
    [{ price: 200 }, 'price 200'],
    [{ shopRating: null }, 'shop has no rating'],
    [{ shopRating: 4 }, 'shop rating 4'],
    [{ title: 'Vape Holder' }, 'sensitive category'],
    [{ title: 'Herbal Diet-Pill Box' }, 'sensitive category'],
    [{ imageUrl: null }, 'no picture'],
  ])('rejects %o', (changes, reason) => {
    expect(check(changes)).toContain(reason)
  })

  it('blocks whole words only', () => {
    expect(check({ title: 'Vaporizer Lamp' })).toBeNull()
  })
})
