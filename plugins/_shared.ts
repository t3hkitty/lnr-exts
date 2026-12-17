export interface PluginFilterOption {
  label: string;
  value: string;
}

export interface PluginFilter {
  type: 'Picker';
  label: string;
  value: string;
  options: PluginFilterOption[];
}

export interface NovelItem {
  name: string;
  path: string;
  cover?: string;
}

export interface ChapterItem {
  name: string;
  path: string;
  releaseTime?: string;
  chapterNumber?: number;
}

export interface SourceNovel extends NovelItem {
  author?: string;
  status?: string;
  summary?: string;
  genres?: string;
  chapters?: ChapterItem[];
}

export class CloudflareChallengeError extends Error {
  constructor(
    public readonly url: string,
    public readonly status: number,
    message = 'Cloudflare/bot challenge detected'
  ) {
    super(`[CLOUDFLARE_CHALLENGE:${status}] ${message} (${url})`);
    this.name = 'CloudflareChallengeError';
  }
}

export async function fetchHtml(url: string): Promise<string> {
  const res = await fetch(url, {
    headers: {
      'user-agent':
        'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36',
      accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
    }
  });
  const body = await res.text();
  const lower = body.toLowerCase();
  const isCf =
    res.headers.get('cf-mitigated')?.toLowerCase() === 'challenge' ||
    res.status === 403 ||
    res.status === 503 ||
    res.status === 429 ||
    lower.includes('just a moment...') ||
    lower.includes('/cdn-cgi/challenge-platform/');
  if (isCf) {
    throw new CloudflareChallengeError(url, res.status);
  }
  return body;
}

export function extractAnchorItems(
  html: string,
  baseUrl: string,
  hrefRegex: RegExp
): NovelItem[] {
  const items: NovelItem[] = [];
  let match: RegExpExecArray | null;
  while ((match = hrefRegex.exec(html)) !== null && items.length < 40) {
    const rawHref = match[1].trim();
    const path = rawHref.startsWith('http')
      ? rawHref.replace(baseUrl, '') || rawHref
      : rawHref;
    const name = match[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (name && path && !items.some((i) => i.path === path)) {
      items.push({ name, path });
    }
  }
  return items;
}

export function extractMetaTitle(html: string, fallback: string): string {
  const h1 = /<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(html);
  if (h1?.[1]) {
    const clean = h1[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (clean) return clean;
  }
  return fallback;
}

export function extractChapterBody(html: string): string {
  const article =
    /<div[^>]+class="[^"]*(?:chapter-content|entry-content|reading-content|text-left)[^"]*"[^>]*>([\s\S]*?)<\/div>/i.exec(
      html
    ) ?? /<article[^>]*>([\s\S]*?)<\/article>/i.exec(html);
  return article ? article[1].trim() : html;
}
