import fs from 'node:fs'
import path from 'node:path'
import type { Shortlist } from '../domain/types'
import { UserError } from '../errors'

const DIRECTORY = 'output'
const SHORTLIST_FILE = path.join(DIRECTORY, 'shortlist.json')

export function writeOutput(name: string, content: string): string {
  const file = path.join(DIRECTORY, name)
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, content)
  return file
}

export function readShortlist(): Shortlist & { currency: string } {
  if (!fs.existsSync(SHORTLIST_FILE)) {
    throw new UserError('There is no shortlist yet. Run `npm run shortlist` first.')
  }
  return JSON.parse(fs.readFileSync(SHORTLIST_FILE, 'utf8')) as Shortlist & { currency: string }
}
