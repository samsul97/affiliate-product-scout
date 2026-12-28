# Data sources

## CSV files

`products.csv` and `reviews.csv` need a header row with these columns.

| products.csv                                | Meaning                                                                  |
| ------------------------------------------- | ------------------------------------------------------------------------ |
| `id`, `title`, `url`                        | A unique id, the name and the product page                               |
| `searchTerm`                                | Must match one of `searchTerms` in the config                            |
| `rank`                                      | Position in the best-seller list. 1 is the best seller                   |
| `price`                                     | A plain number in the currency from the config                           |
| `rating`, `ratingCount`                     | Leave `rating` empty when there is none                                  |
| `shopName`, `shopRating`, `shopRatingCount` | The shop and its reputation                                              |
| `imageUrl`                                  | Products without a picture are turned down                               |
| `commissionRate`                            | Optional. 0.05 means 5%. Leave empty to use the estimate from the config |

| reviews.csv       | Meaning                                          |
| ----------------- | ------------------------------------------------ |
| `id`, `productId` | A unique id, and the product it belongs to       |
| `rating`, `text`  | 1 to 5, and what the buyer wrote                 |
| `createdAt`       | `YYYY-MM-DD`. An empty date is treated as recent |

CSV files have no trend or competition data, so both parts score a neutral 50%.

## Apify

A run uses three actors: Shopee products and reviews, Google Trends, and TikTok top ads. Other people maintain them, so their price, fields and terms can change. Check them, and the marketplace's own terms, before you rely on the results.

A run does not start when less than $1 of your monthly Apify credit is left. Reviews are requested only for products that could make the list.

## RapidAPI

With `RAPIDAPI_KEY` set, a live run also asks [Shopee Live Affiliate Intelligence](https://rapidapi.com/search/shopee%20affiliate) for the real commission rate. It sends 20 products per request, because free plans limit requests per month. Products without a known rate keep the estimate, and the report marks them.

That service also returns ready-made affiliate links. This tool ignores them, because they may credit someone else's account. Create your links in your own affiliate dashboard.

## Add a marketplace

Implement `ProductSource` from [src/sources/types.ts](../src/sources/types.ts) and add it to `createSource` in [src/cli/commands/shortlist.ts](../src/cli/commands/shortlist.ts). Nothing else needs to change.

```ts
export interface ProductSource {
  findProducts: (searchTerms: string[]) => Promise<Product[]>
  findSignals: (searchTerms: string[]) => Promise<MarketSignal[]>
  findReviews: (products: Product[]) => Promise<Review[]>
  findCommissionRates?: (products: Product[]) => Promise<Map<string, number>>
}
```
