export class KnowledgeService {
  constructor(sourcePath = "./data/knowledge.json") {
    this.sourcePath = sourcePath;
    this.knowledge = { categories: [] };
    this.fallbackAnswer = "Leider konnte ich das Thema noch nicht eindeutig zuordnen.\nBitte beschreiben Sie Ihr Anliegen etwas genauer.";
  }

  async load() {
    const response = await fetch(this.sourcePath, { cache: "no-store" });

    if (!response.ok) {
      throw new Error(`Knowledge file could not be loaded: ${response.status}`);
    }

    const parsed = await response.json();

    if (!parsed || !Array.isArray(parsed.categories)) {
      throw new Error("Knowledge file has an invalid structure.");
    }

    this.knowledge = parsed;
    return this.knowledge;
  }

  getCategories() {
    return this.knowledge.categories;
  }

  listCategories() {
    return this.knowledge.categories.map((category) => category.title);
  }

  getCategory(name) {
    const normalizedName = this.#normalize(name);
    return this.knowledge.categories.find((category) => {
      return this.#normalize(category.title) === normalizedName;
    }) || null;
  }

  getCategoryResponse(name) {
    const category = this.getCategory(name);
    if (!category) {
      return null;
    }

    return {
      title: category.title,
      description: category.description,
      typicalQuestions: Array.isArray(category.typicalQuestions) ? category.typicalQuestions : []
    };
  }

  search(keyword) {
    const normalizedKeyword = this.#normalize(keyword);
    if (!normalizedKeyword) {
      return [];
    }

    return this.knowledge.categories
      .filter((category) => this.#categoryMatches(category, normalizedKeyword))
      .map((category) => ({
        ...category,
        answer: this.#buildAnswer(category)
      }));
  }

  findMatch(userMessage) {
    const matches = this.search(userMessage);
    if (matches.length === 0) {
      return null;
    }

    return {
      answer: matches[0].answer,
      category: matches[0].title,
      source: "category"
    };
  }

  getLocalAnswer(userMessage) {
    const match = this.findMatch(userMessage);
    return match?.answer || this.fallbackAnswer;
  }

  createFutureAiContext(userMessage) {
    return {
      userMessage,
      categories: this.listCategories()
    };
  }

  #categoryMatches(category, normalizedKeyword) {
    const title = this.#normalize(category.title);
    const description = this.#normalize(category.description);
    const keywords = Array.isArray(category.keywords) ? category.keywords : [];
    const typicalQuestions = Array.isArray(category.typicalQuestions) ? category.typicalQuestions : [];
    const documents = Array.isArray(category.documents) ? category.documents : [];

    return [title, description]
      .some((field) => this.#contains(field, normalizedKeyword))
      || keywords.some((keyword) => this.#contains(this.#normalize(keyword), normalizedKeyword))
      || typicalQuestions.some((question) => this.#contains(this.#normalize(question), normalizedKeyword))
      || documents.some((document) => this.#contains(this.#normalize(document), normalizedKeyword));
  }

  #buildAnswer(category) {
    const documents = (category.documents || []).join(", ");
    return `${category.title}: ${category.description} Relevante Dokumente: ${documents}.`;
  }

  #normalize(value) {
    return String(value || "")
      .toLowerCase()
      .replace(/\s+/g, " ")
      .trim();
  }

  #contains(field, normalizedKeyword) {
    if (!field || !normalizedKeyword) {
      return false;
    }

    return field.includes(normalizedKeyword);
  }
}
