export class CareEngine {
  constructor() {
    this.rules = [
      { type: "HKP", keywords: ["hkp", "haeusliche krankenpflege", "haeuslichen krankenpflege"] },
      { type: "Pflegegrad", keywords: ["pflegegrad", "pflegegrade", "begutachtung", "md"] },
      { type: "Verhinderungspflege", keywords: ["verhinderungspflege", "ersatzpflege"] },
      { type: "Tagespflege", keywords: ["tagespflege", "teilstationaer", "tagesbetreuung"] },
      { type: "Beratungseinsatz", keywords: ["beratungseinsatz", "beratungsbesuch"] },
      { type: "Hauswirtschaft", keywords: ["hauswirtschaft", "haushaltshilfe", "einkaufen", "putzen"] },
      { type: "Medikamentengabe", keywords: ["medikamentengabe", "medikament", "tabletten", "medikation"] },
      { type: "Wundversorgung", keywords: ["wundversorgung", "wunde", "verband", "verbandswechsel"] },
      { type: "Blutdruck", keywords: ["blutdruck", "rr", "hypertonie"] },
      { type: "Ablehnung", keywords: ["ablehnung", "abgelehnt", "widerspruch"] },
      { type: "Genehmigung", keywords: ["genehmigung", "bewilligung", "bewilligt"] }
    ];
  }

  analyze(text) {
    const normalizedText = this.#normalize(text);
    if (!normalizedText) {
      return {
        type: "unknown",
        confidence: 0,
        keywords: []
      };
    }

    let bestMatch = {
      type: "unknown",
      confidence: 0,
      keywords: []
    };

    for (const rule of this.rules) {
      const matchedKeywords = rule.keywords.filter((keyword) => {
        const normalizedKeyword = this.#normalize(keyword);
        return normalizedText.includes(normalizedKeyword);
      });

      if (matchedKeywords.length === 0) {
        continue;
      }

      const confidence = matchedKeywords.length / rule.keywords.length;

      if (confidence > bestMatch.confidence) {
        bestMatch = {
          type: rule.type,
          confidence: Number(confidence.toFixed(2)),
          keywords: matchedKeywords
        };
      }
    }

    return bestMatch;
  }

  #normalize(value) {
    return String(value || "")
      .toLowerCase()
      .replace(/\s+/g, " ")
      .trim();
  }
}
