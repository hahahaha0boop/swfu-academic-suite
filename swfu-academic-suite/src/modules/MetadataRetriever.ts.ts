declare const Zotero: any;

interface ItemMetadata {
  title: string;
  authors: string[];
  publicationTitle: string;
  date: string;
  volume?: string;
  issue?: string;
  pages?: string;
  doi?: string;
  url?: string;
  abstract?: string;
}

export class MetadataRetriever {
  public async fetchFromCNKI(title: string): Promise<ItemMetadata | null> {
    // 实际使用需集成CNKI翻译器，此处为示例
    return null;
  }

  public updateItemMetadata(item: any, metadata: ItemMetadata): void {
    item.setField("title", metadata.title);
    if (metadata.publicationTitle) item.setField("publicationTitle", metadata.publicationTitle);
    if (metadata.date) item.setField("date", metadata.date);
    if (metadata.volume) item.setField("volume", metadata.volume);
    if (metadata.issue) item.setField("issue", metadata.issue);
    if (metadata.pages) item.setField("pages", metadata.pages);
    if (metadata.doi) item.setField("DOI", metadata.doi);
    item.saveTx();
  }

  public async fetchSelectedItems(): Promise<void> {
    const items = Zotero.getActiveZoteroPane().getSelectedItems();
    Zotero.alert(null, "提示", `选中 ${items.length} 个条目，此功能需联网配置CNKI翻译器。`);
  }

  public async batchFetch(): Promise<void> {
    await this.fetchSelectedItems();
  }

  public async matchLocalAttachments(): Promise<void> {
    Zotero.alert(null, "提示", "请选择PDF文件夹进行匹配（功能开发中）。");
  }
}