# Data, sources and licences

## Match data: Cricsheet

All ball-by-ball cricket data in this project comes from **[Cricsheet](https://cricsheet.org)**.

> Contains information from Cricsheet (https://cricsheet.org), which is made available under the ODC Attribution License (https://opendatacommons.org/licenses/by/1-0/).

| | |
|---|---|
| Source | Cricsheet "Indian Premier League" JSON download, https://cricsheet.org/downloads/ipl_json.zip |
| Archive contents | 1,243 IPL matches, JSON format v1.3.0 (stated in the archive's own `README.txt`) |
| Demo match | Cricsheet match id **1181768**: IPL 2019 Final, Mumbai Indians v Chennai Super Kings, 12 May 2019, Hyderabad (file metadata: data version 1.3.0, created 2019-05-12, revision 2) |
| Licence | **Open Data Commons Attribution License (ODC-By)**. The licence text shipped in the archive is kept in `data/raw/LICENSE.txt`, and a copy sits next to the published match file in `public/matches/ODC-By-LICENSE.txt`. |

How the source was confirmed: the archive's `README.txt` says "data files from Cricsheet", the match file's own metadata matches that format version, and the licence file in the archive is the ODC-By text. Note: that file is titled "ODC Attribution License (ODC-By)" and does not print a version number; the standard ODC-By text is version 1.0 (https://opendatacommons.org/licenses/by/1-0/).

### What this project derives from it

| Derived item | How | Licence note |
|---|---|---|
| `public/matches/ipl2019-final.json` | One match, flattened to a list of balls by `scripts/convert-cricsheet.ts` | A Derivative Database of Cricsheet data: ODC-By applies, notice and licence copy included alongside (`SOURCE.txt`, `ODC-By-LICENSE.txt`) |
| `src/engine/wp-table.json` | Empirical win-probability table counted from about 1,200 IPL matches by `scripts/build-wp-table.ts` (the demo match is excluded) | Derived from Cricsheet data: credit as above |
| `public/ai-cache/ipl2019-final.json` | Short texts about balls of the demo match, written offline from engine state | Describes the demo match; credit as above |

### What the data does not contain

- No shot positions or directions. The shot map in the 3D pitch is **illustrative** (seeded random), not real data.
- No live feed. The app replays a finished match.

### Attribution text to reuse

Short form: `Ball-by-ball data: Cricsheet (cricsheet.org), ODC-By.`

Full form (the wording suggested by Section 4.3 of the licence): `Contains information from Cricsheet (https://cricsheet.org), which is made available under the ODC Attribution License (https://opendatacommons.org/licenses/by/1-0/).`

### Notes

- Cricsheet, the IPL and the teams do not endorse this project. Team names appear as plain text only; there are no team or league logos.
- To refresh the data, download the zip above into `data/raw/` (the match files are git-ignored) and re-run the scripts listed in the README.

## Code

The source code is MIT licensed: see `LICENSE`. The licence covers the code only, not the data above.

## Fonts

Clash Display and General Sans are loaded from Fontshare's CDN (Indian Type Foundry free font licence). JetBrains Mono is loaded from Google Fonts' CDN (SIL Open Font License). The font files are not stored in this repository.
