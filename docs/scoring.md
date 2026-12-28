# How scoring works

Each part is a number from 0 to 1. The score is their weighted average, shown from 0 to 100. The report always lists the parts, so you can see why a product ranks where it does.

| Part         | What raises it                                                                                |
| ------------ | --------------------------------------------------------------------------------------------- |
| `demand`     | A high position in the best-seller list (70%) and many ratings (30%)                          |
| `commission` | Price times the real rate, or `commissionRate` when unknown. Full marks at `commissionTarget` |
| `trend`      | Search interest in the latest third of the period compared with the rest                      |
| `openness`   | Few popular ads for the same words. Five or more means crowded                                |
| `trust`      | Shop rating above 4.5 (60%) and many shop ratings (40%)                                       |

A part without data scores 50%, so it neither helps nor hurts.

The thresholds are judgment calls, not findings. Change the weights once you have your own sales numbers.

## Reviews

Only reviews from the last `maxAgeDays` count.

| Review                                                  | Counts against the product |
| ------------------------------------------------------- | -------------------------- |
| 3 stars or fewer, about the product or without a reason | 1                          |
| 4 or 5 stars that mention a flaw                        | 0.5                        |
| 3 stars or fewer, only about the shop or delivery       | 0                          |

A product is turned down when the total divided by the number of reviews is above `maxComplaintRatio`, or when there are fewer than `minCount` reviews.

Phrases such as "no damage at all" are removed first, so praise is not read as a complaint. To add a language, copy [src/reviews/themes/en.ts](../src/reviews/themes/en.ts), register it in `index.ts`, and add its code to `reviewLanguage` in [src/config/schema.ts](../src/config/schema.ts).
