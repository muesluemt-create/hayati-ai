export class HKPDocumentBuilder {
  constructor() {
    this.document = null;
  }

  build(data) {
    const createdAt = new Date().toLocaleDateString("de-DE");

    this.document = {
      createdAt,
      status: "Fertig",
      patient: data.patientName || "",
      birthDate: data.birthDate || "",
      diagnosis: data.diagnosis || "",
      insurance: data.healthInsurance || "",
      doctor: data.doctor || "",
      service: data.requestedService || "",
      frequency: data.frequency || "",
      duration: data.duration || ""
    };

    return this.document;
  }

  exportJSON() {
    return JSON.stringify(this.document, null, 2);
  }

  toMarkdown(document = this.document) {
    if (!document) {
      return "";
    }

    return [
      "# HKP-Anforderung",
      "",
      "Patient:",
      document.patient,
      "",
      "Geburtsdatum:",
      document.birthDate,
      "",
      "Diagnose:",
      document.diagnosis,
      "",
      "Krankenkasse:",
      document.insurance,
      "",
      "Arzt:",
      document.doctor,
      "",
      "Leistung:",
      document.service,
      "",
      "Häufigkeit:",
      document.frequency,
      "",
      "Dauer:",
      document.duration,
      "",
      "Status:",
      document.status,
      "",
      "Erstellt:",
      document.createdAt
    ].join("\n");
  }
}