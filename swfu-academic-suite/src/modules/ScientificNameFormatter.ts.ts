declare const Zotero: any;

interface NameMatch {
  type: string;
  original: string;
  genus: string;
  species?: string;
}

interface FormattedResult {
  formatted: string;
  matches: NameMatch[];
}

export class ScientificNameFormatter {
  private patterns = {
    binomial: /\b([A-Z][a-z]+)\s+([a-z]+)\b/g,
    trinomial: /\b([A-Z][a-z]+)\s+([a-z]+)\s+(subsp\.|var\.|f\.)\s+([a-z]+)\b/g,
    withAuthor: /\b([A-Z][a-z]+)\s+([a-z]+)\s+([A-Z][a-z.,&\(\)\s]+?)(?=\s|$|\.|,|;|\))/g,
    abbreviated: /\b([A-Z]\.)\s+([a-z]+)\b/g,
    genusOnly: /\b([A-Z][a-z]+)\b(?=\s(?!et\s|ex\s))/g
  };

  public formatTitle(title: string): FormattedResult {
    let formatted = title;
    const matches: NameMatch[] = [];

    formatted = formatted.replace(this.patterns.binomial, (match, genus, species) => {
      matches.push({ type: 'binomial', original: match, genus, species });
      return `<i>${genus} ${species}</i>`;
    });

    formatted = formatted.replace(this.patterns.trinomial, (match, genus, species, marker, infra) => {
      matches.push({ type: 'trinomial', original: match, genus, species });
      return `<i>${genus} ${species}</i> ${marker} <i>${infra}</i>`;
    });

    formatted = formatted.replace(this.patterns.withAuthor, (match, genus, species, author) => {
      matches.push({ type: 'withAuthor', original: match, genus, species });
      return `<i>${genus} ${species}</i> ${author}`;
    });

    formatted = formatted.replace(this.patterns.abbreviated, (match, abbr, species) => {
      matches.push({ type: 'abbreviated', original: match, genus: abbr, species });
      return `<i>${abbr} ${species}</i>`;
    });

    formatted = formatted.replace(this.patterns.genusOnly, (match, genus) => {
      if (formatted.includes(`<i>${genus}</i>`)) return match;
      matches.push({ type: 'genus', original: match, genus });
      return `<i>${genus}</i>`;
    });

    formatted = this.correctCapitalization(formatted);
    return { formatted, matches };
  }

  private correctCapitalization(text: string): string {
    return text.replace(/<i>([^<]+)<\/i>/g, (_, content) => {
      const parts = content.split(' ');
      if (parts.length >= 2) {
        const genus = parts[0].charAt(0).toUpperCase() + parts[0].slice(1).toLowerCase();
        const species = parts[1].toLowerCase();
        return `<i>${genus} ${species}${parts.length > 2 ? ' ' + parts.slice(2).join(' ') : ''}</i>`;
      }
      const corrected = content.charAt(0).toUpperCase() + content.slice(1).toLowerCase();
      return `<i>${corrected}</i>`;
    });
  }

  public async formatSelectedItems(): Promise<void> {
    const items = Zotero.getActiveZoteroPane().getSelectedItems();
    for (const item of items) {
      const title = item.getField("title");
      if (title) {
        const { formatted } = this.formatTitle(title);
        if (formatted !== title) {
          item.setField("title", formatted);
          await item.saveTx();
        }
      }
    }
    Zotero.alert(null, "完成", `已格式化 ${items.length} 个条目。`);
  }

  public async batchFormat(): Promise<void> {
    await this.formatSelectedItems();
  }

  public autoCorrectCapitalization(): void {
    const items = Zotero.getActiveZoteroPane().getSelectedItems();
    for (const item of items) {
      let title = item.getField("title");
      if (title) {
        title = this.correctCapitalization(title);
        item.setField("title", title);
        item.saveTx();
      }
    }
    Zotero.alert(null, "完成", "大小写校正完成。");
  }
}