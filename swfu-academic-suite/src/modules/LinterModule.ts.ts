declare const Zotero: any;

interface LinterRule {
  name: string;
  shouldApply(item: any): boolean;
  apply(item: any): Promise<void>;
}

class TitleCaseRule implements LinterRule {
  name = "标题句子大小写";
  shouldApply(item: any): boolean { return true; }
  async apply(item: any): Promise<void> {
    let title = item.getField("title");
    if (title) {
      title = title.charAt(0).toUpperCase() + title.slice(1);
      item.setField("title", title);
    }
  }
}

class DOICleanupRule implements LinterRule {
  name = "DOI清理";
  shouldApply(item: any): boolean { return !!item.getField("DOI"); }
  async apply(item: any): Promise<void> {
    let doi = item.getField("DOI");
    doi = doi.replace(/^https?:\/\/doi\.org\//i, "");
    item.setField("DOI", doi);
  }
}

export class LinterModule {
  private rules: LinterRule[] = [];

  constructor() {
    this.rules = [new TitleCaseRule(), new DOICleanupRule()];
  }

  public async lintSingleItem(item: any): Promise<void> {
    for (const rule of this.rules) {
      if (rule.shouldApply(item)) await rule.apply(item);
    }
    await item.saveTx();
  }

  public async lintSelectedItems(): Promise<void> {
    const items = Zotero.getActiveZoteroPane().getSelectedItems();
    for (const item of items) await this.lintSingleItem(item);
    Zotero.alert(null, "完成", `已检查并修复 ${items.length} 个条目。`);
  }

  public async batchLint(): Promise<void> {
    await this.lintSelectedItems();
  }

  public async detectDuplicates(): Promise<void> {
    Zotero.alert(null, "提示", "重复检测功能开发中。");
  }
}