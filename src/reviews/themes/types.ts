export interface ComplaintVocabulary {
  /** Phrases that sound like a complaint but praise the product, such as "no damage at all". */
  reassurance: RegExp
  /** Problems with the product itself. */
  product: Record<string, RegExp>
  /** Problems with the shop or the delivery. Reported, but not held against the product. */
  service: Record<string, RegExp>
}
