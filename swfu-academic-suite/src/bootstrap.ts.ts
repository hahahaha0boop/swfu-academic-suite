import { MetadataRetriever } from "./modules/MetadataRetriever";
import { ScientificNameFormatter } from "./modules/ScientificNameFormatter";
import { LinterModule } from "./modules/LinterModule";
import { PreviewDialog } from "./modules/PreviewDialog";

declare const Zotero: any;

export class Bootstrap {
  private metadataRetriever: MetadataRetriever | null = null;
  private scientificNameFormatter: ScientificNameFormatter | null = null;
  private linterModule: LinterModule | null = null;
  private previewDialog: PreviewDialog | null = null;
  private menuID: string = "swfu-academic-suite-menu";

  public install() {
    Zotero.log("SWFU Academic Suite 插件安装中...");
  }

  public async startup() {
    Zotero.log("SWFU Academic Suite 插件启动中...");
    
    this.metadataRetriever = new MetadataRetriever();
    this.scientificNameFormatter = new ScientificNameFormatter();
    this.linterModule = new LinterModule();
    this.previewDialog = new PreviewDialog();
    
    this.registerContextMenu();
    
    Zotero.log("SWFU Academic Suite 插件启动完成！");
  }

  public shutdown() {
    Zotero.log("SWFU Academic Suite 插件关闭中...");
    this.unregisterContextMenu();
    
    this.metadataRetriever = null;
    this.scientificNameFormatter = null;
    this.linterModule = null;
    this.previewDialog = null;
  }

  public uninstall() {
    Zotero.log("SWFU Academic Suite 插件卸载中...");
  }

  private registerContextMenu() {
    const menuPopup = document.getElementById("zotero-item-menu");
    if (!menuPopup) return;

    const menuItem = document.createElement("menu");
    menuItem.id = this.menuID;
    menuItem.setAttribute("label", "SWFU文献管理器");
    
    const popup = document.createElement("menupopup");

    // 一键完成按钮
    const oneClickItem = document.createElement("menuitem");
    oneClickItem.setAttribute("label", "🚀 一键完成所有处理");
    oneClickItem.setAttribute("style", "color: #d32f2f; font-weight: bold;");
    oneClickItem.addEventListener("command", async () => {
      await this.runAllProcesses();
    });
    popup.appendChild(oneClickItem);
    
    const separator = document.createElement("menuseparator");
    popup.appendChild(separator);

    // 元数据抓取
    const metadataMenu = document.createElement("menu");
    metadataMenu.setAttribute("label", "📚 元数据抓取");
    const metadataPopup = document.createElement("menupopup");
    
    const fetchCNKI = document.createElement("menuitem");
    fetchCNKI.setAttribute("label", "抓取知网元数据");
    fetchCNKI.addEventListener("command", () => this.metadataRetriever?.fetchSelectedItems());
    
    const batchFetch = document.createElement("menuitem");
    batchFetch.setAttribute("label", "批量抓取元数据");
    batchFetch.addEventListener("command", () => this.metadataRetriever?.batchFetch());
    
    const matchAttach = document.createElement("menuitem");
    matchAttach.setAttribute("label", "匹配本地附件");
    matchAttach.addEventListener("command", () => this.metadataRetriever?.matchLocalAttachments());
    
    metadataPopup.appendChild(fetchCNKI);
    metadataPopup.appendChild(batchFetch);
    metadataPopup.appendChild(matchAttach);
    metadataMenu.appendChild(metadataPopup);
    
    // 拉丁学名格式化
    const sciNameMenu = document.createElement("menu");
    sciNameMenu.setAttribute("label", "🌿 拉丁学名格式化");
    const sciNamePopup = document.createElement("menupopup");
    
    const formatCurrent = document.createElement("menuitem");
    formatCurrent.setAttribute("label", "格式化当前标题");
    formatCurrent.addEventListener("command", async () => await this.scientificNameFormatter?.formatSelectedItems());
    
    const batchFormat = document.createElement("menuitem");
    batchFormat.setAttribute("label", "批量格式化");
    batchFormat.addEventListener("command", async () => await this.scientificNameFormatter?.batchFormat());
    
    const previewFormat = document.createElement("menuitem");
    previewFormat.setAttribute("label", "预览格式化结果");
    previewFormat.addEventListener("command", async () => await this.previewDialog?.showPreview());
    
    const autoCorrect = document.createElement("menuitem");
    autoCorrect.setAttribute("label", "大小写自动校正");
    autoCorrect.addEventListener("command", () => this.scientificNameFormatter?.autoCorrectCapitalization());
    
    sciNamePopup.appendChild(formatCurrent);
    sciNamePopup.appendChild(batchFormat);
    sciNamePopup.appendChild(previewFormat);
    sciNamePopup.appendChild(autoCorrect);
    sciNameMenu.appendChild(sciNamePopup);
    
    // Linter 格式检查
    const linterMenu = document.createElement("menu");
    linterMenu.setAttribute("label", "✅ 格式检查与规范化");
    const linterPopup = document.createElement("menupopup");
    
    const lintSelected = document.createElement("menuitem");
    lintSelected.setAttribute("label", "检查并修复当前条目");
    lintSelected.addEventListener("command", () => this.linterModule?.lintSelectedItems());
    
    const lintBatch = document.createElement("menuitem");
    lintBatch.setAttribute("label", "批量检查与修复");
    lintBatch.addEventListener("command", () => this.linterModule?.batchLint());
    
    const duplicate = document.createElement("menuitem");
    duplicate.setAttribute("label", "检测重复条目");
    duplicate.addEventListener("command", () => this.linterModule?.detectDuplicates());
    
    linterPopup.appendChild(lintSelected);
    linterPopup.appendChild(lintBatch);
    linterPopup.appendChild(duplicate);
    linterMenu.appendChild(linterPopup);
    
    popup.appendChild(metadataMenu);
    popup.appendChild(sciNameMenu);
    popup.appendChild(linterMenu);
    menuItem.appendChild(popup);
    
    menuPopup.appendChild(menuItem);
  }

  private unregisterContextMenu() {
    const menuItem = document.getElementById(this.menuID);
    if (menuItem) menuItem.remove();
  }

  private async runAllProcesses(): Promise<void> {
    const items = Zotero.getActiveZoteroPane().getSelectedItems();
    if (!items || items.length === 0) {
      Zotero.alert(null, "提示", "请先选中要处理的文献条目。");
      return;
    }

    const progress = new Zotero.ProgressWindow();
    progress.changeHeadline("一键处理进行中");
    progress.show();

    let success = 0, fail = 0;

    try {
      // 步骤1：元数据抓取
      progress.setMessage("📚 正在从 CNKI 抓取元数据...");
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        progress.setProgress((i / items.length) * 33);
        try {
          if (!item.getField("title")) continue;
          const metadata = await this.metadataRetriever?.fetchFromCNKI(item.getField("title"));
          if (metadata) this.metadataRetriever?.updateItemMetadata(item, metadata);
        } catch (e) { fail++; }
      }

      // 步骤2：拉丁学名格式化
      progress.setMessage("🌿 正在识别并格式化拉丁学名...");
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        progress.setProgress(33 + (i / items.length) * 33);
        try {
          const title = item.getField("title");
          if (title) {
            const { formatted } = this.scientificNameFormatter!.formatTitle(title);
            if (formatted !== title) {
              item.setField("title", formatted);
              await item.saveTx();
            }
          }
        } catch (e) { fail++; }
      }

      // 步骤3：Linter 检查与修复
      progress.setMessage("✅ 正在执行格式检查与规范化...");
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        progress.setProgress(66 + (i / items.length) * 34);
        try {
          await this.linterModule?.lintSingleItem(item);
          success++;
        } catch (e) { fail++; }
      }
    } finally {
      progress.close();
    }

    Zotero.alert(null, "一键处理结果", `成功处理: ${success} 条\n失败: ${fail} 条`);
  }
}