# lnr-exts (`t3hkitty/lnr-exts`)

LNReader-compatible plugin repository for **KittsReader** (`t3hkitty/kittsreader`).

> **Credits:** All of the real, hard base work was done by the [`lnreader/lnreader-plugins`](https://github.com/lnreader/lnreader-plugins) (MIT) contributors and [`izoreal/OpenlibExtended`](https://github.com/izoreal/OpenlibExtended) (AGPL-3.0). A code-hating kitty bravely donated tokens to the cause while **Antigravity (AGY)** assembled these extensions on top.

## Plugin Repositories

Import these URLs inside **kittsreader / LNReader** under **Settings → Repositories → Add Repository**:

* **Official LNReader Plugins (v3.0.0):**
  `https://raw.githubusercontent.com/LNReader/lnreader-plugins/plugins/v3.0.0/.dist/plugins.min.json`
* **Personal Extensions (`t3hkitty/lnr-exts`):**
  `https://raw.githubusercontent.com/t3hkitty/lnr-exts/main/.dist/plugins.min.json` *(update path once built/published)*

## Active Plugins
- `novelarchive.ts` (`novelarchive-st`)
- `novelcodex.ts` (`novelcodex-org`)
- `fullnovels.ts` (`fullnovels-com`)
- `noveli.ts` (`noveli-to`)
- `xnovel.ts` (`xnovel-me`)

> **Note:** Anna's Archive / Open-SLUM plugins (`openlib-extended`, `annas-archive-*`, `welib-org`) were removed due to recent Cloudflare hardening.

## Attribution
- Built to be compatible with [`lnreader/lnreader-plugins`](https://github.com/lnreader/lnreader-plugins) (MIT License).
- Search, filter, and Cloudflare-challenge detection logic adapted from [`izoreal/OpenlibExtended`](https://github.com/izoreal/OpenlibExtended) (AGPL-3.0 License).

## Pay It Forward (For Forks & Future Maintainers)

If you fork this repo, make it your own! A few small favors help whoever picks it up next:

- **Keep the context:** Leave `AGENTS.md` and `docs/decisions.md` intact, and append your own settled choices (`YYYY-MM-DD · Decision · Why · Rejected`) so future contributors—human or tooling—know what changed and why.
- **Keep the credit:** Preserve existing `LICENSE` notices and FOSS attributions when rebranding or remixing.
- **Share back if you can:** If you fix a bug, smooth out onboarding, or find a cleaner pattern, feel free to open a PR or drop a quick note upstream—even a small fix helps the next person who forks it.
