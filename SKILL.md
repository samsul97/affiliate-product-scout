---
name: affiliate-product-scout
description: Shortlists affiliate products by rating, demand, commission and recent buyer complaints, then writes an honest content brief. Use when the user wants to choose products to promote, check a product's reviews for problems, or prepare an affiliate video or post.
---

# Affiliate product scout

Run all npm commands from this skill's folder.

## Workflow

1. **Ask only what you need.** Product category, price range, country, and whether the user has a product list. Commission rate if they know it.
2. **Set up once.** If `node_modules` is missing, run `npm install`.
3. **Write a config.** Copy `config/default.json` or `config/indonesia.json` to `data/<name>.json` and change the search terms, prices and limits.
4. **Get the products.**
   - User's own list: save it as `products.csv` and `reviews.csv` in `data/<name>`, following [docs/data-sources.md](docs/data-sources.md). Leave unknown values empty. Never fill in ratings or reviews yourself.
   - Live data: needs the user's Apify token in `.env`, and Apify bills them. Say so and wait for their agreement before you run `--source apify`.
5. **Shortlist.** `npm run shortlist -- --config data/<name>.json --data data/<name>`, then read `output/shortlist.md`.
6. **Explain it.** For each product: why it ranks there and what buyers complain about. Mention good candidates that were turned down and why. Say that the score does not predict sales.
7. **Brief.** After the user picks, run `npm run brief -- <id>` and write from that brief only.

## Rules

- Never invent sizes, materials, prices, reviews or experience with the product. If a fact is missing, ask or leave it out.
- Mention the main complaint in the content. Do not hide it.
- Always say that the link is an affiliate link.
- Do not loosen the requirements just to fill the list. A short list is a valid result.
- Never print the Apify token or store it outside `.env`.
