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

class NovelArchivePlugin {
  public readonly id = 'novelarchive-st';
  public readonly name = 'NovelArchive';
  public readonly version = '1.0.0';
  public readonly site = 'https://novelarchive.st';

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
    const html = await fetchHtml(`${this.site}/library?page=${pageNo}`);
    return extractAnchorItems(html, this.site, /href="([^"]*\/(?:novel|book|series)\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/gi);
  }

  public async searchNovels(searchTerm: string, pageNo: number): Promise<NovelItem[]> {
    const html = await fetchHtml(
      `${this.site}/library?q=${encodeURIComponent(searchTerm)}&page=${pageNo}`
    );
    return extractAnchorItems(html, this.site, /href="([^"]*\/(?:novel|book|series)\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/gi);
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

export default new NovelArchivePlugin();
