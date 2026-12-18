# lnr-exts (`t3hkitty/lnr-exts`)

LNReader-compatible plugin repository for **KittsReader** (`t3hkitty/kittsreader`).

> **Credits:** All of the real, hard base work was done by the [`lnreader/lnreader-plugins`](https://github.com/lnreader/lnreader-plugins) (MIT) contributors and [`izoreal/OpenlibExtended`](https://github.com/izoreal/OpenlibExtended) (AGPL-3.0). A code-hating kitty bravely donated tokens to the cause while **Antigravity (AGY)** assembled these extensions on top.

## Plugin Repositories

Import these URLs inside **kittsreader / LNReader** under **Settings → Repositories → Add Repository**:

* **Official LNReader Plugins (v3.0.0):**
  `https://raw.githubusercontent.com/LNReader/lnreader-plugins/plugins/v3.0.0/.dist/plugins.min.json`
* **Personal Extensions (`t3hkitty/lnr-exts`):**
  `https://raw.githubusercontent.com/t3hkitty/lnr-exts/main/.dist/plugins.min.json` *(update path once built/published)*

## `plugins/openlib-extended.ts`
- Derived from [`izoreal/OpenlibExtended`](https://github.com/izoreal/OpenlibExtended) (AGPL-3.0).
- **Filter Mapping:** Maps `type`, `fileType`, `language`, and `sort` into LNReader `Picker` filters for `kittsreader`'s unified Browse/Filter mode.
- **Mirror / Chapter Representation:** `parseNovel` exposes each mirror/format as a chapter entry; `parseChapter` returns a clean HTML mirror card with `data-kittsreader-epub-intake="true"`.
- **Cloudflare Pass-Through:** Detects `403`/`503`/`429` and `cf-mitigated`/`cf-ray`/challenge markers, throwing `CloudflareChallengeError` so `kittsreader` surfaces the WebView prompt.
- **Direct EPUB-Import Bridge:** `kittsreader` intercepts `.epub` download links from `openlib-extended` and routes them straight into local library import rather than rendering raw binary data as chapter text.

## Attribution
- Built to be compatible with [`lnreader/lnreader-plugins`](https://github.com/lnreader/lnreader-plugins) (MIT License).
- Search, filter, and Cloudflare-challenge detection logic adapted from [`izoreal/OpenlibExtended`](https://github.com/izoreal/OpenlibExtended) (AGPL-3.0 License).
