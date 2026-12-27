import { describe, expect, it } from 'vitest'
import { loadConfig, parseConfig } from '../src/config/load'
import { UserError } from '../src/errors'
import { config } from './helpers'

describe('config', () => {
  it('accepts every bundled config', () => {
    expect(() => loadConfig('config/default.json')).not.toThrow()
    expect(() => loadConfig('config/indonesia.json')).not.toThrow()
  })

  it('names the setting that is wrong', () => {
    const wrong = { ...config, reviews: { ...config.reviews, maxComplaintRatio: 25 } }
    expect(() => parseConfig(wrong)).toThrow(/maxComplaintRatio/)
  })

  it('catches misspelled settings', () => {
    expect(() => parseConfig({ ...config, serchTerms: [] })).toThrow(UserError)
  })
})
