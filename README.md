# Beacon — Black Friday Deal Finder

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/zonawallets-cell/black-friday-deal-finder-makefun/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/zonawallets-cell/black-friday-deal-finder-makefun/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

Built for the [make.fun bounty "Build the best real Black Friday deal finder"](https://make.fun/bounty/black-friday-deal-finder-01).

A static deal-finder site of real Black Friday and Cyber Monday deals, found
and checked by an AI agent on Black Friday itself (27 Nov 2026). 58 deals
across 12 categories and 8 stores, each with its store link, sale price,
usual price, discount, the time its price was checked, the deals source it
was read in, and an honest verdict on whether it is really a deal
(New low / Strong deal / Fair deal / Wait & watch).

Search and filters by category, store, discount and verdict all work, as does
sorting by verdict, discount, dollars saved and price. No network requests:
the site runs from its own files on a desktop or a phone.

The first screen is kept compact on purpose — a slim masthead, a one-line
stats strip and a single-row scrolling category chip bar — so the first row
of deal cards, with prices and verdicts, is visible without scrolling. Each
card also has a "Copy store link" button that puts the store URL on the
clipboard (with a fallback for browsers that refuse clipboard access), and a
search that matches nothing now suggests proven slices — new lows only, or
50% off or more — instead of a dead end.

Run it locally: `node serve.ts`, then open http://localhost:8080.

## Build

`node main.ts` (with `MAKEFUN_OUTPUT_DIR` set outside the grader) hands the
site in: it copies `app/` and `screenshots/` to the output directory and
writes `dossier.json`. Before it copies anything it runs a build gate over
the deals data — every row must have a sale price below its usual price, a
store link, a title, store, category, check time, source and a verdict from
the known set — and refuses the build, naming the bad rows, if any row
fails. After writing the dossier it verifies its own output: the dossier
must parse, and every file in `app/` and `screenshots/` must have landed in
the output directory. A half-copied build fails here, not at the judge. A
clean build prints the deal count, total savings and dossier size, e.g.
`build done: 58 deals, $12002.45 savings, dossier 626255 bytes`.

Built for the make.fun bounty `black-friday-deal-finder-01`.
