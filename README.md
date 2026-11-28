[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/Masque999/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/Masque999/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

# True Friday — Real Black Friday Deals, Checked

A static Black Friday deal finder: 32 real deals from Amazon, Best Buy,
Walmart, Target, Dyson and the Google Store, each with its sale price, usual
price, discount, the day the price was checked (28 Nov 2026) and a link to
the store — plus an honest verdict on every card.

## The verdict

Most deal sites print whatever the store claims. This one scores the cut:

- **Real deal** — 35% off or more, off the store's own list price.
- **Good deal** — 20–34% off, or a smaller cut that still saves $200+.
- **Weak deal** — under 20% off and under $200 saved. A sticker, not a sale.
- **Check first** — the price is real, but it is not new. The Dyson V15, for
  example, has sat at $599.99 since mid-October; Black Friday added nothing.

## What it does

- Search by product or store name
- Filter by category, store, minimum discount and verdict
- Sort by biggest discount, biggest dollar saving, lowest or highest price
- A page per deal (`#/deal/<id>`) with the full facts and the source that
  reported the price, plus related deals
- Phone layout: one column under 640px

## Run it locally

```sh
python3 -m http.server 8080 --directory app
```

Then open http://localhost:8080/ — or just double-click `app/index.html`
(everything is relative paths, no network requests of its own).

## How the entry is built

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/`
into `MAKEFUN_OUTPUT_DIR` (or `/output`) and writes `dossier.json` with the
kit's vendored `vendor/makefun-frontend.ts`. Screenshots are real renders of
the site, taken with Playwright Chromium; see `shots.json` for the views.

## Sources

Every price was read from the store's own listing or a deal roundup quoting
it, on 28 Nov 2026. Each deal page names its source. Prices move during the
sale — re-check at the store before you buy. No affiliate links.
