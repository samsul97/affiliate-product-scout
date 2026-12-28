import { stringify } from 'csv-stringify/sync'
import type { Shortlist } from '../domain/types'
import { describeCommission, describeComplaints, formatMoney, formatPercentage } from './format'

/** A report for people: what was picked, why, and what was turned down. */
export function shortlistToMarkdown(shortlist: Shortlist, currency: string): string {
  const { products, rejected, productCount, createdAt } = shortlist
  const picked = products.map((product, index) => {
    const parts = Object.entries(product.components)
      .map(([name, value]) => `${name} ${formatPercentage(value)}`)
      .join(', ')
    const complaints = describeComplaints(product.reviews)
    return [
      `## ${index + 1}. ${product.title}`,
      '',
      `- Score: **${product.score}** (${parts})`,
      `- Price: ${formatMoney(product.price, currency)}, commission ${describeCommission(product, currency)}`,
      `- Recent complaints: ${complaints.length > 0 ? complaints.join('; ') : 'none found'}`,
      `- Link: ${product.url}`,
    ].join('\n')
  })
  const reasons = rejected.map(({ title, reason }) => `- ${title}: ${reason}`)

  return [
    `# Shortlist, ${createdAt.slice(0, 10)}`,
    `${products.length} of ${productCount} products made the list.`,
    ...picked,
    '## Turned down',
    reasons.length > 0 ? reasons.join('\n') : 'Nothing.',
    '',
  ].join('\n\n')
}

/** A table for a spreadsheet, with an empty column for your affiliate links. */
export const shortlistToCsv = ({ products }: Shortlist): string =>
  stringify(
    products.map((product) => ({
      id: product.id,
      title: product.title,
      url: product.url,
      affiliateUrl: '',
      price: product.price,
      commission: product.commission,
      commissionIsEstimate: product.commissionRate === null,
      score: product.score,
      complaints: describeComplaints(product.reviews).join('; '),
    })),
    { header: true },
  )
