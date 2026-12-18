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
  artist?: string;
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

function assertNotChallenge(res: Response, body: string, url: string): void {
  const cfMitigated = res.headers.get('cf-mitigated')?.toLowerCase() === 'challenge';
  const hasCfRay = Boolean(res.headers.get('cf-ray'));
  const lower = body.toLowerCase();
  const hasMarker =
    lower.includes('just a moment...') ||
    lower.includes('attention required! | cloudflare') ||
    lower.includes('/cdn-cgi/challenge-platform/') ||
    lower.includes('cf-browser-verification') ||
    lower.includes('ddos-guard');

  if (cfMitigated || res.status === 403 || res.status === 503 || res.status === 429 || (hasCfRay && hasMarker) || hasMarker) {
    throw new CloudflareChallengeError(url, res.status);
  }
}

async function fetchHtml(url: string): Promise<string> {
  const res = await fetch(url, {
    headers: {
      'user-agent':
        'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
      accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
    }
  });
  const body = await res.text();
  assertNotChallenge(res, body, url);
  return body;
}

export interface OpenlibMirrorOptions {
  id: string;
  name: string;
  site: string;
  version?: string;
}

class OpenlibExtendedPlugin {
  public readonly id: string;
  public readonly name: string;
  public readonly version: string;
  public readonly site: string;
  public readonly icon = 'src/en/openlib/icon.png';

  constructor(opts: OpenlibMirrorOptions) {
    this.id = opts.id;
    this.name = opts.name;
    this.site = opts.site;
    this.version = opts.version ?? '1.0.1';
  }

  public readonly filters: Record<string, PluginFilter> = {
    type: {
      type: 'Picker',
      label: 'Type',
      value: '',
      options: [
        { label: 'All', value: '' },
        { label: 'Fiction', value: 'book_fiction' },
        { label: 'Non-fiction', value: 'book_nonfiction' },
        { label: 'Comics', value: 'book_comic' },
        { label: 'Magazine', value: 'magazine' }
      ]
    },
    fileType: {
      type: 'Picker',
      label: 'Format',
      value: 'epub',
      options: [
        { label: 'All', value: '' },
        { label: 'EPUB', value: 'epub' },
        { label: 'PDF', value: 'pdf' },
        { label: 'MOBI', value: 'mobi' },
        { label: 'AZW3', value: 'azw3' }
      ]
    },
    language: {
      type: 'Picker',
      label: 'Language',
      value: 'en',
      options: [
        { label: 'All', value: '' },
        { label: 'English', value: 'en' },
        { label: 'Japanese', value: 'ja' },
        { label: 'Spanish', value: 'es' }
      ]
    },
    sort: {
      type: 'Picker',
      label: 'Sort',
      value: '',
      options: [
        { label: 'Most Relevant', value: '' },
        { label: 'Newest', value: 'newest' },
        { label: 'Oldest', value: 'oldest' },
        { label: 'Largest', value: 'largest' },
        { label: 'Smallest', value: 'smallest' }
      ]
    }
  };

  public async popularNovels(
    pageNo: number,
    options?: { filters?: Record<string, { value: string }> }
  ): Promise<NovelItem[]> {
    return this.searchNovels('a', pageNo, options);
  }

  public async searchNovels(
    searchTerm: string,
    pageNo: number,
    options?: { filters?: Record<string, { value: string }> }
  ): Promise<NovelItem[]> {
    const f = options?.filters ?? {};
    const params = new URLSearchParams();
    params.set('q', searchTerm);
    params.set('page', String(pageNo));
    if (f.type?.value) params.set('content', f.type.value);
    if (f.fileType?.value) params.set('ext', f.fileType.value);
    if (f.language?.value) params.set('lang', f.language.value);
    if (f.sort?.value) params.set('sort', f.sort.value);

    const url = `${this.site}/search?${params.toString()}`;
    const html = await fetchHtml(url);
    const items: NovelItem[] = [];
    const linkRegex = /href="(\/md5\/[a-f0-9]+)"[^>]*>([\s\S]*?)<\/a>/gi;
    let match: RegExpExecArray | null;
    while ((match = linkRegex.exec(html)) !== null && items.length < 30) {
      const path = match[1];
      const title = match[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      if (title && !items.some((i) => i.path === path)) {
        items.push({ name: title, path });
      }
    }
    return items;
  }

  public async parseNovel(novelPath: string): Promise<SourceNovel> {
    const url = novelPath.startsWith('http') ? novelPath : `${this.site}${novelPath}`;
    const html = await fetchHtml(url);
    const titleMatch = /<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(html);
    const title = titleMatch
      ? titleMatch[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
      : novelPath;

    const chapters: ChapterItem[] = [];
    const mirrorRegex = /href="([^"]*(?:slow_download|fast_download|libgen|ipfs)[^"]*)"[^>]*>([\s\S]*?)<\/a>/gi;
    let m: RegExpExecArray | null;
    let idx = 1;
    while ((m = mirrorRegex.exec(html)) !== null && idx <= 12) {
      const href = m[1].startsWith('http') ? m[1] : `${this.site}${m[1]}`;
      const label = m[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() || `Mirror ${idx}`;
      chapters.push({
        name: `${label} (Mirror ${idx})`,
        path: href,
        chapterNumber: idx
      });
      idx += 1;
    }

    return {
      name: title,
      path: novelPath,
      status: 'Completed',
      summary: `Resolved from OpenlibExtended (${url})`,
      chapters
    };
  }

  public async parseChapter(chapterPath: string): Promise<string> {
    const url = chapterPath.startsWith('http') ? chapterPath : `${this.site}${chapterPath}`;
    const html = await fetchHtml(url);
    const directMatch = /href="([^"]+\.(?:epub|pdf|mobi|azw3)[^"]*)"/i.exec(html);
    const downloadUrl = directMatch ? directMatch[1] : url;

    return [
      '<div class="openlib-mirror-card">',
      '  <h3>OpenlibExtended Mirror</h3>',
      `  <p>Source: <code>${url}</code></p>`,
      `  <p><a href="${downloadUrl}" data-kittsreader-epub-intake="true">Download / Import EPUB into KittsReader</a></p>`,
      '</div>'
    ].join('\n');
  }
}

export function createOpenlibMirrorPlugin(opts: OpenlibMirrorOptions) {
  return new OpenlibExtendedPlugin(opts);
}

export default createOpenlibMirrorPlugin({
  id: 'openlib-extended',
  name: 'OpenlibExtended (annas-archive.li)',
  site: 'https://annas-archive.li',
  version: '1.0.1',
});
