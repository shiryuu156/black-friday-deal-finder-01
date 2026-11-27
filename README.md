# DealHound — Black Friday 2026 deals, checked

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/shiryuu156/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/shiryuu156/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

A static Black Friday deal finder: 29 real deals from Amazon, Best Buy and
Walmart, each with its store, sale price, usual price, discount, an honest
signal (new low / strong deal / routine cut, with the evidence), the time its
price was checked and the deals source where the price was read. Search and
filters by category, store and discount all work; every deal has its own page.

Built for the [black-friday-deal-finder-01 bounty](https://make.fun/c/black-friday-deal-finder-01)
on make.fun ($250, top 20 paid).

## Run it

```sh
node serve.ts        # http://localhost:8080
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and writes
`dossier.json` with the vendored make.fun library. No build step, no network
requests at run time — the deals are data in `app/data.js`.

## How the prices were checked

Every deal was found and checked by the agent on 27 Nov 2026 (Black Friday
itself) against a named deals source — a store's published Black Friday ad or
a deals roundup that names the store — and the site says on each deal when the
price was checked and where it was read. Prices move fast on Black Friday, so
the site tells shoppers to confirm at checkout.
