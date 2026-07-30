export class DocumentStore {
  constructor() {
    this.storageKey = "hayati-hkp-documents";
  }

  save(document) {
    const documents = this.getAll();
    documents.push(document);
    localStorage.setItem(this.storageKey, JSON.stringify(documents));
    return documents.length;
  }

  getAll() {
    const raw = localStorage.getItem(this.storageKey);

    if (!raw) {
      return [];
    }

    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  getLast() {
    const documents = this.getAll();
    return documents.length > 0 ? documents[documents.length - 1] : null;
  }

  clear() {
    localStorage.removeItem(this.storageKey);
  }
}