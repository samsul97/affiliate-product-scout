import { UserError } from '../../errors'
import { createBrief } from '../../report/brief'
import { readShortlist, writeOutput } from '../output'

export function brief(id: string | undefined) {
  const { products, currency } = readShortlist()
  const product = products.find((candidate) => candidate.id === id)
  if (!product) {
    const available = products.map((candidate) => candidate.id).join(', ')
    throw new UserError(`Which product? The shortlist has: ${available}`)
  }
  console.log(writeOutput(`briefs/${product.id}.md`, createBrief(product, currency)))
}
