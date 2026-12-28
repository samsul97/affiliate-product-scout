# affiliate-product-scout

Finds affiliate products worth recommending. It drops weak products, scores the rest, and reads recent reviews for complaints before you promote anything.

[Baca dalam bahasa Indonesia](README.id.md).

```
3 of 7 products made the list.
  79.9  Folding Desk 80 cm Oak (desk-oak)
  66.6  Bamboo Drawer Organizer (drawer-bamboo)
  58.8  Clear Drawer Trays Set of 6 (drawer-clear)
```

Every product that was turned down comes with a reason:

> Folding Desk 60 cm White: 50% of 6 recent reviews complain about the product

## Try it

You need [Node.js](https://nodejs.org) 22.12 or newer. The example data is made up, and no account is needed.

```bash
npm install
npm run shortlist         # writes output/shortlist.md, .csv and .json
npm run brief -- desk-oak # writes output/briefs/desk-oak.md
```

A brief gives a script writer the facts, the complaints buyers had, and the points to answer honestly.

## Use it with Claude Code

Open this folder in [Claude Code](https://claude.com/claude-code) and ask in plain words:

> Here is a CSV of kitchen products under $40. Which three should I make videos about?

Claude reads [SKILL.md](SKILL.md) and explains each choice. To use it from any folder, clone the repository into `~/.claude/skills/affiliate-product-scout`.

## Use your own products

**From files.** Put `products.csv` and `reviews.csv` in a folder, in the same format as [examples/data](examples/data), then:

```bash
npm run shortlist -- --data data/kitchen
```

**From live data.** Collects Shopee best sellers and reviews, Google Trends, and popular TikTok ads through [Apify](https://apify.com). It uses your own account, and Apify bills you for each run. Copy `.env.example` to `.env`, add your token, then:

```bash
npm run shortlist -- --source apify --config config/indonesia.json
```

Add a [RapidAPI](https://rapidapi.com) key as well to score products on the commission Shopee really pays, instead of an estimate.

See [Data sources](docs/data-sources.md) for the file format, the cost check and how to add a marketplace.

## How it decides

1. **Requirements.** Rating, price, shop rating, a picture, and no sensitive category.
2. **Score.** Demand, commission, trend, competition and shop trust, each with a weight you choose.
3. **Variety.** One search term cannot fill the whole list.
4. **Reviews.** Recent complaints about the product count against it. Complaints about the shop are reported only.

Search terms, limits and weights live in [config/default.json](config/default.json). [How scoring works](docs/scoring.md) explains each number.

## Limits

- The score ranks products against your own settings. It does not predict sales.
- Complaints are found by matching phrases, in English and Indonesian. Read a few reviews yourself before you decide.
- Commission is an estimate, marked as such, unless you provide the real rate in the CSV or through RapidAPI.
- It does not create affiliate links, make videos or post anything.

## Project layout

```
src/config      settings and their validation
src/domain      the types everything else shares
src/sources     where data comes from: CSV files, Apify and RapidAPI
src/pipeline    requirements, and the steps from products to shortlist
src/scoring     the score and its parts
src/reviews     finds complaints, with one vocabulary per language
src/report      the shortlist report, table and briefs
src/cli         the commands above
```

[Contributing](CONTRIBUTING.md) covers the development setup.

## License

[MIT](LICENSE). Made by [Samsul Hadi](https://samsulhadiss.com).
