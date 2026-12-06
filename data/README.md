# data/

- `raw/` holds the Cricsheet IPL download (`ipl_json.zip`, 1,243 matches, JSON format v1.3.0). **The match files are not committed** (git-ignored); download them from https://cricsheet.org/downloads/ipl_json.zip when you need to re-run `scripts/build-wp-table.ts` or `scripts/convert-cricsheet.ts`.
- `raw/LICENSE.txt` is the licence text that ships in that archive (Open Data Commons Attribution License, ODC-By). It is committed on purpose: it must travel with the data.

Source: Cricsheet, https://cricsheet.org. Contains information from Cricsheet, which is made available under the ODC Attribution License (https://opendatacommons.org/licenses/by/1-0/).

Full details and what this project derives from the data: [`docs/DATA.md`](../docs/DATA.md).
