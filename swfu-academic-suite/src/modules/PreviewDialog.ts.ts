declare const Zotero: any;

export class PreviewDialog {
  public async showPreview(): Promise<void> {
    const items = Zotero.getActiveZoteroPane().getSelectedItems();
    if (!items.length) return;
    
    let msg = "预览格式化结果：\n\n";
    for (const item of items) {
      const title = item.getField("title") || "";
      msg += `原始：${title}\n`;
    }
    Zotero.alert(null, "预览", msg);
  }
}