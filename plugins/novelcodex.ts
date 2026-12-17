import {
  extractAnchorItems,
  extractChapterBody,
  extractMetaTitle,
  fetchHtml,
  type ChapterItem,
  type NovelItem,
  type PluginFilter,
  type SourceNovel
} from './_shared.js';

class NovelCodexPlugin {
  public readonly id = 'novelcodex-org';
  public readonly name = 'NovelCodex';
  public readonly version = '1.0.0';
  public readonly site = 'https://novelcodex.org';

  public readonly filters: Record<string, PluginFilter> = {
    sort: {
      type: 'Picker',
      label: 'Sort',
      value: 'latest',
      options: [
        { label: 'Latest', value: 'latest' },
        { label: 'Popular', value: 'popular' }
      ]
    }
  };

  public async popularNovels(pageNo: number): Promise<NovelItem[]> {
    const html = await fetchHtml(`${this.site}/novels?page=${pageNo}`);
    return extractAnchorItems(html, this.site, /href="([^"]*\/novel\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/gi);
  }

  public async searchNovels(searchTerm: string, pageNo: number): Promise<NovelItem[]> {
    const html = await fetchHtml(
      `${this.site}/search?q=${encodeURIComponent(searchTerm)}&page=${pageNo}`
    );
    return extractAnchorItems(html, this.site, /href="([^"]*\/novel\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/gi);
  }

  public async parseNovel(novelPath: string): Promise<SourceNovel> {
    const url = novelPath.startsWith('http') ? novelPath : `${this.site}${novelPath}`;
    const html = await fetchHtml(url);
    const chapters: ChapterItem[] = extractAnchorItems(
      html,
      this.site,
      /href="([^"]*\/chapter[^"]*)"[^>]*>([\s\S]*?)<\/a>/gi
    ).map((c, idx) => ({ name: c.name, path: c.path, chapterNumber: idx + 1 }));

    return {
      name: extractMetaTitle(html, novelPath),
      path: novelPath,
      status: 'Ongoing',
      chapters
    };
  }

  public async parseChapter(chapterPath: string): Promise<string> {
    const url = chapterPath.startsWith('http') ? chapterPath : `${this.site}${chapterPath}`;
    return extractChapterBody(await fetchHtml(url));
  }
}

export default new NovelCodexPlugin();
