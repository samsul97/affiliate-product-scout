import type { ShortlistedProduct } from '../domain/types'
import { describeComplaints, formatMoney } from './format'

const QUESTIONS: Record<string, string> = {
  size: 'Show the size next to something familiar, and tell viewers to measure first.',
  quality: 'Say what it is made of and what it is not suited for.',
  damaged: 'Tell buyers to film the unboxing and check for damage.',
  'does not work': 'Say how to test it on arrival and how returns work.',
  incomplete: 'List what should be in the box.',
}

/** Everything a script writer needs, and nothing they would have to invent. */
export function createBrief(product: ShortlistedProduct, currency: string): string {
  const { reviews } = product
  const answers = reviews.complaints.flatMap(({ theme }) => QUESTIONS[theme] ?? [])
  const bullet = (lines: string[], fallback: string) =>
    (lines.length > 0 ? lines : [fallback]).map((line) => `- ${line}`).join('\n')

  return [
    `# Brief: ${product.title}`,
    '## Facts you may use',
    bullet(
      [
        `Price when checked: ${formatMoney(product.price, currency)}`,
        `Rating: ${product.rating} from ${product.ratingCount} buyers`,
        `Sold by ${product.shopName}, rated ${product.shopRating}`,
        `Page: ${product.url}`,
      ],
      '',
    ),
    '## What buyers complained about',
    bullet(describeComplaints(reviews), 'Nothing in recent reviews.'),
    '## Answer this honestly in the video or caption',
    bullet(answers, 'Nothing specific. Do not claim it is perfect.'),
    '## Rules',
    bullet(
      [
        'Only use facts from this brief or the product page. Look up sizes and materials there.',
        'Do not say or suggest that you own or tried it, unless you did.',
        'Say clearly that the link is an affiliate link.',
        'Check the price again before publishing.',
      ],
      '',
    ),
    '',
  ].join('\n\n')
}
