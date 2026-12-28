import { loadConfig } from '../../config/load'
import type { Config } from '../../config/schema'
import { UserError } from '../../errors'
import { createShortlist } from '../../pipeline/create-shortlist'
import { shortlistToCsv, shortlistToMarkdown } from '../../report/shortlist'
import { createApifySource } from '../../sources/apify'
import { createApifyClient } from '../../sources/apify/client'
import { createCsvSource } from '../../sources/csv'
import { createCommissionFinder } from '../../sources/rapidapi'
import type { ProductSource } from '../../sources/types'
import { writeOutput } from '../output'

interface Options {
  config: string
  source: string
  data: string
}

function createSource({ source, data }: Options, config: Config): ProductSource {
  if (source === 'csv') return createCsvSource(data)
  if (source !== 'apify') throw new UserError(`Unknown source "${source}". Use csv or apify.`)
  const token = process.env.APIFY_TOKEN
  if (!token) throw new UserError('Set APIFY_TOKEN in .env first.')
  const live = createApifySource(createApifyClient(token), config)
  const key = process.env.RAPIDAPI_KEY
  return key ? { ...live, findCommissionRates: createCommissionFinder(key, config.country) } : live
}

export async function shortlist(options: Options) {
  const config = loadConfig(options.config)
  const result = await createShortlist(createSource(options, config), config)
  writeOutput(
    'shortlist.json',
    `${JSON.stringify({ currency: config.currency, ...result }, null, 2)}\n`,
  )
  writeOutput('shortlist.csv', shortlistToCsv(result))
  const report = writeOutput('shortlist.md', shortlistToMarkdown(result, config.currency))

  console.log(`${result.products.length} of ${result.productCount} products made the list.`)
  for (const { score, title, id } of result.products) console.log(`  ${score}  ${title} (${id})`)
  console.log(`Details and reasons: ${report}`)
}
