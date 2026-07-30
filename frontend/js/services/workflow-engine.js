export class WorkflowEngine {
  constructor() {
    this.workflows = new Map();
    this.activeWorkflow = null;
    this.currentStepIndex = -1;
    this.answers = {};
  }

  register(name, workflow) {
    const steps = Array.isArray(workflow) ? workflow : workflow?.steps;

    if (!name || !Array.isArray(steps)) {
      throw new Error("Workflow registration requires a name and ordered steps.");
    }

    this.workflows.set(name, steps);
  }

  start(name) {
    const workflow = this.workflows.get(name);

    if (!workflow) {
      throw new Error(`Workflow not found: ${name}`);
    }

    this.activeWorkflow = name;
    this.currentStepIndex = 0;
    this.answers = {};

    return this.getCurrentStep();
  }

  next(answer) {
    const step = this.getCurrentStep();

    if (!step) {
      return null;
    }

    const normalizedAnswer = String(answer || "").trim();
    const validator = typeof step.validator === "function" ? step.validator : () => true;

    if (!validator(normalizedAnswer)) {
      return step;
    }

    this.answers[step.field] = normalizedAnswer;
    this.currentStepIndex += 1;

    return this.getCurrentStep();
  }

  previous() {
    if (!this.activeWorkflow || this.currentStepIndex <= 0) {
      return null;
    }

    const currentStep = this.getWorkflowSteps()[this.currentStepIndex - 1];
    delete this.answers[currentStep.field];
    this.currentStepIndex -= 1;

    return this.getCurrentStep();
  }

  cancel() {
    this.activeWorkflow = null;
    this.currentStepIndex = -1;
    this.answers = {};
  }

  isFinished() {
    if (!this.activeWorkflow) {
      return false;
    }

    return this.currentStepIndex >= this.getWorkflowSteps().length;
  }

  getCurrentStep() {
    if (!this.activeWorkflow || this.isFinished()) {
      return null;
    }

    return this.getWorkflowSteps()[this.currentStepIndex] || null;
  }

  getAnswers() {
    return { ...this.answers };
  }

  getActiveWorkflowName() {
    return this.activeWorkflow;
  }

  getWorkflowSteps() {
    return this.activeWorkflow ? this.workflows.get(this.activeWorkflow) || [] : [];
  }
}