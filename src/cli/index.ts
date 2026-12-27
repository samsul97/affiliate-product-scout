import fs from 'node:fs'
import { parseArgs } from 'node:util'
import { UserError } from '../errors'
import { brief } from './commands/brief'
import { shortlist } from './commands/shortlist'

const HELP = `Usage: npm run <command> -- [options]

  shortlist [--config config/default.json] [--source csv|apify] [--data examples/data]
            pick products and explain every choice
  brief     <product id>
            write a brief for one product from the shortlist`

async function main() {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: {
      config: { type: 'string', default: 'config/default.json' },
      source: { type: 'string', default: 'csv' },
      data: { type: 'string', default: 'examples/data' },
    },
  })
  if (fs.existsSync('.env')) process.loadEnvFile('.env')
  const [command, id] = positionals

  if (command === 'shortlist') return shortlist(values)
  if (command === 'brief') return brief(id)
  console.log(HELP)
}

main().catch((error: unknown) => {
  console.error(error instanceof UserError ? error.message : error)
  process.exitCode = 1
})
