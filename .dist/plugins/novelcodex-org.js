var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);

// plugins/novelcodex.ts
var novelcodex_exports = {};
__export(novelcodex_exports, {
  default: () => novelcodex_default
});
module.exports = __toCommonJS(novelcodex_exports);

// plugins/_shared.ts
var CloudflareChallengeError = class extends Error {
  constructor(url, status, message = "Cloudflare/bot challenge detected") {
    super(`[CLOUDFLARE_CHALLENGE:${status}] ${message} (${url})`);
    __publicField(this, "url", url);
    __publicField(this, "status", status);
    this.name = "CloudflareChallengeError";
  }
};
async function fetchHtml(url) {
  const res = await fetch(url, {
    headers: {
      "user-agent": "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36",
      accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8"
    }
  });
  const body = await res.text();
  const lower = body.toLowerCase();
  const isCf = res.headers.get("cf-mitigated")?.toLowerCase() === "challenge" || res.status === 403 || res.status === 503 || res.status === 429 || lower.includes("just a moment...") || lower.includes("/cdn-cgi/challenge-platform/");
  if (isCf) {
    throw new CloudflareChallengeError(url, res.status);
  }
  return body;
}
function extractAnchorItems(html, baseUrl, hrefRegex) {
  const items = [];
  let match;
  while ((match = hrefRegex.exec(html)) !== null && items.length < 40) {
    const rawHref = match[1].trim();
    const path = rawHref.startsWith("http") ? rawHref.replace(baseUrl, "") || rawHref : rawHref;
    const name = match[2].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    if (name && path && !items.some((i) => i.path === path)) {
      items.push({ name, path });
    }
  }
  return items;
}
function extractMetaTitle(html, fallback) {
  const h1 = /<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(html);
  if (h1?.[1]) {
    const clean = h1[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    if (clean) return clean;
  }
  return fallback;
}
function extractChapterBody(html) {
  const article = /<div[^>]+class="[^"]*(?:chapter-content|entry-content|reading-content|text-left)[^"]*"[^>]*>([\s\S]*?)<\/div>/i.exec(
    html
  ) ?? /<article[^>]*>([\s\S]*?)<\/article>/i.exec(html);
  return article ? article[1].trim() : html;
}

// plugins/novelcodex.ts
var NovelCodexPlugin = class {
  constructor() {
    __publicField(this, "id", "novelcodex-org");
    __publicField(this, "name", "NovelCodex");
    __publicField(this, "version", "1.0.0");
    __publicField(this, "site", "https://novelcodex.org");
    __publicField(this, "filters", {
      sort: {
        type: "Picker",
        label: "Sort",
        value: "latest",
        options: [
          { label: "Latest", value: "latest" },
          { label: "Popular", value: "popular" }
        ]
      }
    });
  }
  async popularNovels(pageNo) {
    const html = await fetchHtml(`${this.site}/novels?page=${pageNo}`);
    return extractAnchorItems(html, this.site, /href="([^"]*\/novel\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/gi);
  }
  async searchNovels(searchTerm, pageNo) {
    const html = await fetchHtml(
      `${this.site}/search?q=${encodeURIComponent(searchTerm)}&page=${pageNo}`
    );
    return extractAnchorItems(html, this.site, /href="([^"]*\/novel\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/gi);
  }
  async parseNovel(novelPath) {
    const url = novelPath.startsWith("http") ? novelPath : `${this.site}${novelPath}`;
    const html = await fetchHtml(url);
    const chapters = extractAnchorItems(
      html,
      this.site,
      /href="([^"]*\/chapter[^"]*)"[^>]*>([\s\S]*?)<\/a>/gi
    ).map((c, idx) => ({ name: c.name, path: c.path, chapterNumber: idx + 1 }));
    return {
      name: extractMetaTitle(html, novelPath),
      path: novelPath,
      status: "Ongoing",
      chapters
    };
  }
  async parseChapter(chapterPath) {
    const url = chapterPath.startsWith("http") ? chapterPath : `${this.site}${chapterPath}`;
    return extractChapterBody(await fetchHtml(url));
  }
};
var novelcodex_default = new NovelCodexPlugin();
exports.default = module.exports.default || module.exports;
