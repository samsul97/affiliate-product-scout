import fs from 'node:fs'
import { z } from 'zod'
import { UserError } from '../errors'
import { configSchema, type Config } from './schema'

export function parseConfig(value: unknown, name = 'config'): Config {
  const result = configSchema.safeParse(value)
  if (!result.success)
    throw new UserError(`${name} is not valid:\n${z.prettifyError(result.error)}`)
  return result.data
}

export function loadConfig(file: string): Config {
  if (!fs.existsSync(file)) throw new UserError(`There is no config file at ${file}.`)
  try {
    return parseConfig(JSON.parse(fs.readFileSync(file, 'utf8')), file)
  } catch (error) {
    if (error instanceof SyntaxError)
      throw new UserError(`${file} is not valid JSON: ${error.message}`)
    throw error
  }
}
