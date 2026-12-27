import type { ComplaintVocabulary } from './types'

export const en: ComplaintVocabulary = {
  reassurance:
    /\b(no|not|without|zero|free of)\s+(any\s+|a\s+single\s+)?(damage\w*|broken|scratch\w*|dent\w*|crack\w*|leak\w*|defect\w*|issue\w*|problem\w*)/gi,
  product: {
    size: /too (small|big|large|short|tight|narrow)|smaller than|bigger than|wrong size|not as (pictured|described|shown)/i,
    quality: /flimsy|thin plastic|cheap(ly)? made|poor quality|falls? apart|wobbl/i,
    damaged: /broken|cracked|dented|scratched|leak(s|ed|ing)|defective|shattered/i,
    'does not work':
      /(does not|doesn't|did not|didn't|stopped|won't) (work|turn on|charge|close|open)|stopped working/i,
    incomplete: /missing (a |the |some )?(part|screw|piece|bolt|manual)|incomplete/i,
  },
  service: {
    shop: /seller|refund|customer service|never replied|cancell?ed/i,
    delivery: /late delivery|arrived late|took (weeks|forever) to (arrive|ship|come)|courier/i,
  },
}
