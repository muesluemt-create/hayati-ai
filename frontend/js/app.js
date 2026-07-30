import { KnowledgeService } from "./services/knowledge-service.js";
import { CareEngine } from "./services/care-engine.js";
import { HKPAssistant } from "./services/hkp-assistant.js";
import { HKPDocumentBuilder } from "./services/hkp-document.js";
import { DocumentStore } from "./services/document-store.js";

const chatForm = document.getElementById("chatForm");
const messageInput = document.getElementById("messageInput");
const chatWindow = document.getElementById("chatWindow");
const knowledgeService = new KnowledgeService();
const careEngine = new CareEngine();
const hkpAssistant = new HKPAssistant();
const hkpDocumentBuilder = new HKPDocumentBuilder();
const documentStore = new DocumentStore();
const FALLBACK_MESSAGE = "Leider konnte ich das Thema noch nicht eindeutig zuordnen.\nBitte beschreiben Sie Ihr Anliegen etwas genauer.";

knowledgeService
    .load()
    .then(() => {
        console.log("Loaded categories:", knowledgeService.listCategories());
    })
    .catch((error) => {
        console.error("Knowledge could not be loaded:", error);
    });

function appendMessage(text, role) {
    const wrapper = document.createElement("article");
    wrapper.className = `message message-${role}`;

    const textNode = document.createElement("p");
    textNode.textContent = text;

    wrapper.appendChild(textNode);
    chatWindow.appendChild(wrapper);
    chatWindow.scrollTop = chatWindow.scrollHeight;

    return wrapper;
}

function replaceMessage(messageElement, text, role) {
    messageElement.className = `message message-${role}`;

    const paragraph = messageElement.querySelector("p");
    paragraph.textContent = text;

    chatWindow.scrollTop = chatWindow.scrollHeight;
}

function formatCategoryMessage(categoryData) {
    const questions = categoryData.typicalQuestions
        .map((question) => `- ${question}`)
        .join("\n");

    return `${categoryData.title}\n\nBeschreibung:\n${categoryData.description}\n\nBitte beantworten Sie folgende Fragen:\n\n${questions}`;
}

function buildHKPDocumentResponse() {
    const documentData = hkpDocumentBuilder.build(hkpAssistant.getData());
    const storedCount = documentStore.save(documentData);
    console.log("HKP document created:", documentData);
    console.log(`DocumentStore:\n${storedCount} document stored.`);

    return {
        message: "✅ HKP-Anforderung erfolgreich erstellt.",
        savedMessage: "Dokument gespeichert.",
        preview: hkpDocumentBuilder.toMarkdown(documentData)
    };
}

function resolveAssistantResponse(userMessage, analysis) {
    if (hkpAssistant.isActive()) {
        const nextStep = hkpAssistant.next(userMessage);

        if (hkpAssistant.isFinished()) {
            return buildHKPDocumentResponse();
        }

        return { message: nextStep };
    }

    if (analysis.type === "HKP") {
        return { message: hkpAssistant.start() };
    }

    const categoryData = knowledgeService.getCategoryResponse(analysis.type);
    if (categoryData) {
        return { message: formatCategoryMessage(categoryData) };
    }

    return { message: FALLBACK_MESSAGE };
}

messageInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        event.preventDefault();
        chatForm.requestSubmit();
    }
});

chatForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const value = messageInput.value.trim();
    if (!value) {
        return;
    }

    appendMessage(value, "user");
    const analysis = careEngine.analyze(value);
    console.log("CareEngine analysis:", analysis);
    messageInput.value = "";
    messageInput.focus();

    const typingMessage = appendMessage("Hayati AI schreibt...", "typing");

    window.setTimeout(() => {
        const response = resolveAssistantResponse(value, analysis);

        replaceMessage(
            typingMessage,
            response.message,
            "assistant"
        );

        if (response.savedMessage) {
            appendMessage(response.savedMessage, "assistant");
        }

        if (response.preview) {
            appendMessage(response.preview, "assistant");
        }

        messageInput.focus();
    }, 1000);
});