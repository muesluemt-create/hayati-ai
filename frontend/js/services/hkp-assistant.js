import { WorkflowEngine } from "./workflow-engine.js";

export class HKPAssistant {
  constructor() {
    this.workflowName = "hkp-assistant";
    this.engine = new WorkflowEngine();
    this.steps = [
      { id: "patient-name", field: "patientName", question: "Wie heißt der Patient?", validator: this.#hasValue },
      { id: "birth-date", field: "birthDate", question: "Geburtsdatum?", validator: this.#hasValue },
      { id: "diagnosis", field: "diagnosis", question: "Welche Diagnose liegt vor?", validator: this.#hasValue },
      { id: "health-insurance", field: "healthInsurance", question: "Welche Krankenkasse ist zuständig?", validator: this.#hasValue },
      { id: "doctor", field: "doctor", question: "Welcher Arzt verordnet die Leistung?", validator: this.#hasValue },
      { id: "requested-service", field: "requestedService", question: "Welche Leistung wird angefragt?", validator: this.#hasValue },
      { id: "frequency", field: "frequency", question: "Wie häufig soll die Leistung erfolgen?", validator: this.#hasValue },
      { id: "duration", field: "duration", question: "Wie lange wird die Leistung benötigt?", validator: this.#hasValue }
    ];

    this.engine.register(this.workflowName, this.steps);
    this.active = false;
  }

  start() {
    this.active = true;
    const step = this.engine.start(this.workflowName);
    return step?.question || null;
  }

  next(answer) {
    if (!this.active || this.isFinished()) {
      return null;
    }

    const nextStep = this.engine.next(answer);

    if (this.isFinished()) {
      this.active = false;
      return this.getResult();
    }

    return nextStep?.question || null;
  }

  previous() {
    const step = this.engine.previous();
    return step?.question || null;
  }

  cancel() {
    this.active = false;
    this.engine.cancel();
  }

  isFinished() {
    return this.engine.isFinished();
  }

  isActive() {
    return this.active;
  }

  getCurrentStep() {
    return this.engine.getCurrentStep();
  }

  getData() {
    return this.engine.getAnswers();
  }

  getResult() {
    if (!this.isFinished()) {
      return null;
    }

    return [
      "========================",
      "",
      "HKP Anfrage",
      "",
      "Patient:",
      this.getData().patientName,
      "",
      "Geburtsdatum:",
      this.getData().birthDate,
      "",
      "Diagnose:",
      this.getData().diagnosis,
      "",
      "Krankenkasse:",
      this.getData().healthInsurance,
      "",
      "Arzt:",
      this.getData().doctor,
      "",
      "Leistung:",
      this.getData().requestedService,
      "",
      "Häufigkeit:",
      this.getData().frequency,
      "",
      "Dauer:",
      this.getData().duration,
      "",
      "Status:",
      "Vollständig",
      "",
      "========================"
    ].join("\n");
  }

  reset() {
    this.cancel();
  }

  #hasValue(value) {
    return Boolean(String(value || "").trim());
  }
}