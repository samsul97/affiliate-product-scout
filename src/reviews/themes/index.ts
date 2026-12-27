import type { Config } from '../../config/schema'
import { en } from './en'
import { id } from './id'
import type { ComplaintVocabulary } from './types'

export type { ComplaintVocabulary }
export const vocabularies: Record<Config['reviewLanguage'], ComplaintVocabulary> = { en, id }
