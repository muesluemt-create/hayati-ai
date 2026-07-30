# Hayati AI – Data Model v1

> **Status:** Draft  
> **Version:** 1.0.0  
> **Letzte Aktualisierung:** 2026-07-30  
> **Zweck:** Architektur-Referenz für das Hayati-AI-Datenmodell. Dieses Dokument dient als Grundlage für die Prisma-Schema-Implementierung.

---

## Inhaltsverzeichnis

1. [Überblick](#überblick)
2. [ERD – Entity Relationship Diagram](#erd)
3. [Kernobjekte](#kernobjekte)
   - [Organization](#organization)
   - [User](#user)
   - [Role](#role)
   - [Patient](#patient)
   - [Insurance](#insurance)
   - [Doctor](#doctor)
   - [HKP](#hkp)
   - [Document](#document)
   - [Task](#task)
   - [Reminder](#reminder)
   - [TimelineEvent](#timelineevent)
   - [Knowledge](#knowledge)

---

## Überblick

Das Datenmodell von Hayati AI ist mandantenfähig (multi-tenant). Alle fachlichen Entitäten sind einer `Organization` zugeordnet. Innerhalb einer Organisation arbeiten `User` (mit zugewiesenen `Role`s) an `Patient`-Akten. Zu jedem Patienten gehören klinische Objekte (`HKP`, `Document`), Aufgaben-Management (`Task`, `Reminder`) und ein lückenloses Verlaufsprotokoll (`TimelineEvent`). Das `Knowledge`-Objekt speichert KI-relevantes Hintergrundwissen organisationsweit.

---

## ERD

```mermaid
erDiagram

  Organization {
    uuid   id           PK
    string name
    string slug         UK
    datetime createdAt
    datetime updatedAt
  }

  Role {
    uuid   id           PK
    string name         UK
    string description
    uuid   organizationId FK
    datetime createdAt
    datetime updatedAt
  }

  User {
    uuid   id           PK
    string email        UK
    string name
    string passwordHash
    uuid   organizationId FK
    uuid   roleId       FK
    datetime createdAt
    datetime updatedAt
  }

  Insurance {
    uuid   id           PK
    string name
    string code         UK
    string type
    uuid   organizationId FK
    datetime createdAt
    datetime updatedAt
  }

  Doctor {
    uuid   id           PK
    string firstName
    string lastName
    string specialty
    string licenseNumber
    uuid   organizationId FK
    datetime createdAt
    datetime updatedAt
  }

  Patient {
    uuid   id           PK
    string firstName
    string lastName
    date   birthDate
    string gender
    string phone
    string email
    uuid   organizationId FK
    uuid   insuranceId  FK
    uuid   doctorId     FK
    uuid   assignedUserId FK
    datetime createdAt
    datetime updatedAt
  }

  HKP {
    uuid   id           PK
    string status
    date   treatmentStart
    date   treatmentEnd
    float  totalCost
    float  insuranceCoverage
    float  patientShare
    string notes
    uuid   patientId    FK
    uuid   createdById  FK
    datetime createdAt
    datetime updatedAt
  }

  Document {
    uuid   id           PK
    string title
    string type
    string storagePath
    string mimeType
    int    sizeBytes
    uuid   patientId    FK
    uuid   uploadedById FK
    datetime createdAt
    datetime updatedAt
  }

  Task {
    uuid   id           PK
    string title
    string description
    string status
    string priority
    date   dueDate
    uuid   patientId    FK
    uuid   assignedToId FK
    uuid   createdById  FK
    uuid   organizationId FK
    datetime createdAt
    datetime updatedAt
  }

  Reminder {
    uuid   id           PK
    string message
    datetime remindAt
    boolean sent
    string channel
    uuid   patientId    FK
    uuid   userId       FK
    uuid   taskId       FK
    datetime createdAt
    datetime updatedAt
  }

  TimelineEvent {
    uuid   id           PK
    string eventType
    string title
    string description
    json   metadata
    uuid   patientId    FK
    uuid   triggeredById FK
    datetime occurredAt
    datetime createdAt
  }

  Knowledge {
    uuid   id           PK
    string title
    string category
    text   content
    json   embedding
    string source
    uuid   organizationId FK
    uuid   createdById  FK
    datetime createdAt
    datetime updatedAt
  }

  Organization ||--o{ Role            : "hat"
  Organization ||--o{ User            : "hat"
  Organization ||--o{ Insurance       : "verwaltet"
  Organization ||--o{ Doctor          : "beschäftigt"
  Organization ||--o{ Patient         : "behandelt"
  Organization ||--o{ Task            : "verwaltet"
  Organization ||--o{ Knowledge       : "besitzt"

  Role         ||--o{ User            : "wird zugewiesen"

  User         ||--o{ Task            : "erstellt"
  User         ||--o{ Task            : "zugewiesen"
  User         ||--o{ Reminder        : "empfängt"
  User         ||--o{ HKP             : "erstellt"
  User         ||--o{ Document        : "lädt hoch"
  User         ||--o{ TimelineEvent   : "löst aus"
  User         ||--o{ Knowledge       : "erstellt"
  User         ||--o{ Patient         : "betreut"

  Insurance    ||--o{ Patient         : "versichert"

  Doctor       ||--o{ Patient         : "behandelt"

  Patient      ||--o{ HKP             : "hat"
  Patient      ||--o{ Document        : "hat"
  Patient      ||--o{ Task            : "betrifft"
  Patient      ||--o{ Reminder        : "hat"
  Patient      ||--o{ TimelineEvent   : "hat"

  Task         ||--o{ Reminder        : "löst aus"
```

---

## Kernobjekte

---

### Organization

**Zweck**  
Die `Organization` ist der oberste Mandant im System. Alle anderen Objekte sind einer Organisation zugeordnet. Sie repräsentiert eine Zahnarztpraxis, Praxisgruppe oder Klinik, die Hayati AI nutzt.

**Wichtigste Attribute**

| Attribut    | Typ      | Beschreibung                                 |
|-------------|----------|----------------------------------------------|
| `id`        | UUID     | Primärschlüssel                              |
| `name`      | String   | Anzeigename der Praxis                       |
| `slug`      | String   | URL-freundlicher Bezeichner (unique)         |
| `createdAt` | DateTime | Erstellungszeitpunkt                         |
| `updatedAt` | DateTime | Letzter Änderungszeitpunkt                   |

**Beziehungen**

| Zielobjekt  | Typ       | Beschreibung                          |
|-------------|-----------|---------------------------------------|
| `User`      | 1 : n     | Alle Benutzer der Organisation        |
| `Role`      | 1 : n     | Rollen innerhalb der Organisation     |
| `Patient`   | 1 : n     | Alle Patienten der Organisation       |
| `Doctor`    | 1 : n     | Alle Ärzte der Organisation           |
| `Insurance` | 1 : n     | Alle Kassen der Organisation          |
| `Task`      | 1 : n     | Organisationsweite Aufgaben           |
| `Knowledge` | 1 : n     | Wissenseinträge der Organisation      |

**Fachliche Verantwortung**  
Mandanten-Isolation: Datenzugriffe werden stets auf die `organizationId` des eingeloggten Nutzers gefiltert. Kein Objekt ist ohne Organisation sichtbar oder erstellbar.

---

### User

**Zweck**  
Ein `User` ist ein authentifizierter Mitarbeiter (Rezeption, Behandler, Admin) innerhalb einer Organisation. Er handelt im System und ist für seine Aktionen verantwortlich (Audit-Trail via `TimelineEvent`).

**Wichtigste Attribute**

| Attribut        | Typ      | Beschreibung                                  |
|-----------------|----------|-----------------------------------------------|
| `id`            | UUID     | Primärschlüssel                               |
| `email`         | String   | Login-E-Mail (unique)                         |
| `name`          | String   | Anzeigename                                   |
| `passwordHash`  | String   | Bcrypt-Hash des Passworts                     |
| `organizationId`| UUID     | Zugehörige Organisation (FK)                  |
| `roleId`        | UUID     | Zugewiesene Rolle (FK, optional)              |

**Beziehungen**

| Zielobjekt      | Typ   | Beschreibung                              |
|-----------------|-------|-------------------------------------------|
| `Organization`  | n : 1 | Gehört zu einer Organisation              |
| `Role`          | n : 1 | Hat eine Rolle (optional)                 |
| `Patient`       | 1 : n | Betreut Patienten                         |
| `Task`          | 1 : n | Erstellt und empfängt Aufgaben            |
| `Reminder`      | 1 : n | Empfängt Erinnerungen                     |
| `HKP`           | 1 : n | Erstellt Heilkostenpläne                  |
| `Document`      | 1 : n | Lädt Dokumente hoch                       |
| `TimelineEvent` | 1 : n | Löst Ereignisse aus                       |
| `Knowledge`     | 1 : n | Erstellt Wissenseinträge                  |

**Fachliche Verantwortung**  
Authentifizierung, Autorisierung (via `Role`) und vollständiger Audit-Trail. Jede fachliche Aktion eines Users wird als `TimelineEvent` protokolliert.

---

### Role

**Zweck**  
Eine `Role` definiert die Berechtigungen und Zuständigkeiten eines Users innerhalb einer Organisation (z. B. `ADMIN`, `BEHANDLER`, `REZEPTION`).

**Wichtigste Attribute**

| Attribut        | Typ     | Beschreibung                             |
|-----------------|---------|------------------------------------------|
| `id`            | UUID    | Primärschlüssel                          |
| `name`          | String  | Rollenbezeichnung (unique)               |
| `description`   | String  | Fachliche Beschreibung (optional)        |
| `organizationId`| UUID    | Zugehörige Organisation (FK)             |

**Beziehungen**

| Zielobjekt     | Typ   | Beschreibung                          |
|----------------|-------|---------------------------------------|
| `Organization` | n : 1 | Gehört zu einer Organisation          |
| `User`         | 1 : n | Wird Usern zugewiesen                 |

**Fachliche Verantwortung**  
Grundlage für das rollenbasierte Zugriffskontrollsystem (RBAC). Berechtigungen werden zur Laufzeit anhand der Rolle geprüft.

---

### Patient

**Zweck**  
Der `Patient` ist die zentrale fachliche Entität. Um ihn herum gruppieren sich alle klinischen, administrativen und kommunikativen Objekte.

**Wichtigste Attribute**

| Attribut          | Typ      | Beschreibung                                 |
|-------------------|----------|----------------------------------------------|
| `id`              | UUID     | Primärschlüssel                              |
| `firstName`       | String   | Vorname                                      |
| `lastName`        | String   | Nachname                                     |
| `birthDate`       | Date     | Geburtsdatum                                 |
| `gender`          | String   | Geschlecht                                   |
| `phone`           | String   | Telefonnummer (optional)                     |
| `email`           | String   | E-Mail-Adresse (optional)                    |
| `organizationId`  | UUID     | Zugehörige Organisation (FK)                 |
| `insuranceId`     | UUID     | Krankenkasse (FK)                            |
| `doctorId`        | UUID     | Behandelnder Arzt (FK, optional)             |
| `assignedUserId`  | UUID     | Zuständiger Mitarbeiter (FK, optional)       |

**Beziehungen**

| Zielobjekt      | Typ   | Beschreibung                             |
|-----------------|-------|------------------------------------------|
| `Organization`  | n : 1 | Gehört zu einer Organisation             |
| `Insurance`     | n : 1 | Hat eine Krankenkasse                    |
| `Doctor`        | n : 1 | Hat einen behandelnden Arzt (optional)   |
| `User`          | n : 1 | Wird von einem Mitarbeiter betreut       |
| `HKP`           | 1 : n | Hat mehrere Heilkostenpläne              |
| `Document`      | 1 : n | Hat Dokumente                            |
| `Task`          | 1 : n | Hat Aufgaben                             |
| `Reminder`      | 1 : n | Hat Erinnerungen                         |
| `TimelineEvent` | 1 : n | Hat eine Verlaufschronik                 |

**Fachliche Verantwortung**  
Datenschutz (DSGVO): Patientendaten sind besonders schützenswert. Zugriff nur innerhalb der eigenen Organisation und nur für berechtigte Rollen.

---

### Insurance

**Zweck**  
`Insurance` repräsentiert eine Krankenkasse oder einen Versicherungsträger, der Patienten versichert. Sie wird organisationsweit gepflegt.

**Wichtigste Attribute**

| Attribut        | Typ    | Beschreibung                             |
|-----------------|--------|------------------------------------------|
| `id`            | UUID   | Primärschlüssel                          |
| `name`          | String | Name der Krankenkasse                    |
| `code`          | String | IK-Nummer / eindeutiger Code (unique)    |
| `type`          | String | Typ: `GKV`, `PKV`, `SONSTIGE`            |
| `organizationId`| UUID   | Zugehörige Organisation (FK)             |

**Beziehungen**

| Zielobjekt     | Typ   | Beschreibung                         |
|----------------|-------|--------------------------------------|
| `Organization` | n : 1 | Gehört zu einer Organisation         |
| `Patient`      | 1 : n | Versichert mehrere Patienten         |

**Fachliche Verantwortung**  
Referenzdaten für die Abrechnung und HKP-Kostenplanung. Der `code` dient als Stammdaten-Schlüssel für externe Abrechnungssysteme.

---

### Doctor

**Zweck**  
Ein `Doctor` ist der behandelnde Zahnarzt oder Spezialist innerhalb einer Organisation. Er ist einem oder mehreren Patienten zugeordnet.

**Wichtigste Attribute**

| Attribut        | Typ    | Beschreibung                             |
|-----------------|--------|------------------------------------------|
| `id`            | UUID   | Primärschlüssel                          |
| `firstName`     | String | Vorname                                  |
| `lastName`      | String | Nachname                                 |
| `specialty`     | String | Fachrichtung (optional)                  |
| `licenseNumber` | String | Approbationsnummer (optional)            |
| `organizationId`| UUID   | Zugehörige Organisation (FK)             |

**Beziehungen**

| Zielobjekt     | Typ   | Beschreibung                         |
|----------------|-------|--------------------------------------|
| `Organization` | n : 1 | Gehört zu einer Organisation         |
| `Patient`      | 1 : n | Behandelt mehrere Patienten          |

**Fachliche Verantwortung**  
Ärztliche Zuordnung für HKP-Erstellung, Dokumentation und Abrechnung. Unterschied zu `User`: Ein `Doctor` muss kein System-Login besitzen.

---

### HKP

**Zweck**  
Der `HKP` (Heil- und Kostenplan) ist das zentrale Abrechnungsdokument in der Zahnarztpraxis. Er dokumentiert geplante Behandlungen, Kostenschätzungen und die Versicherungsaufteilung.

**Wichtigste Attribute**

| Attribut            | Typ      | Beschreibung                               |
|---------------------|----------|--------------------------------------------|
| `id`                | UUID     | Primärschlüssel                            |
| `status`            | String   | `ENTWURF`, `EINGEREICHT`, `GENEHMIGT`, `ABGERECHNET`, `ABGELEHNT` |
| `treatmentStart`    | Date     | Geplanter Behandlungsbeginn                |
| `treatmentEnd`      | Date     | Geplantes Behandlungsende                  |
| `totalCost`         | Float    | Gesamtkosten in EUR                        |
| `insuranceCoverage` | Float    | Kassenanteil in EUR                        |
| `patientShare`      | Float    | Eigenanteil Patient in EUR                 |
| `notes`             | String   | Freitext-Notizen                           |
| `patientId`         | UUID     | Zugehöriger Patient (FK)                   |
| `createdById`       | UUID     | Erstellender User (FK)                     |

**Beziehungen**

| Zielobjekt | Typ   | Beschreibung                             |
|------------|-------|------------------------------------------|
| `Patient`  | n : 1 | Gehört zu einem Patienten               |
| `User`     | n : 1 | Wurde von einem User erstellt           |

**Fachliche Verantwortung**  
Kernprozess der Zahnarztabrechnung. Statusübergänge werden als `TimelineEvent` protokolliert. Basis für KI-gestützte Kostenvorhersagen.

---

### Document

**Zweck**  
`Document` speichert alle patientenbezogenen Dateien: Röntgenbilder, Befunde, Einwilligungen, Abrechnungsbelege. Die eigentliche Datei liegt in einem Object Store (z. B. S3); das Objekt hält nur Metadaten und den Pfad.

**Wichtigste Attribute**

| Attribut        | Typ      | Beschreibung                                    |
|-----------------|----------|-------------------------------------------------|
| `id`            | UUID     | Primärschlüssel                                 |
| `title`         | String   | Anzeigename des Dokuments                       |
| `type`          | String   | `ROENTGEN`, `BEFUND`, `EINWILLIGUNG`, `RECHNUNG`, `SONSTIGE` |
| `storagePath`   | String   | Pfad im Object Store (S3-Key o. ä.)             |
| `mimeType`      | String   | MIME-Typ der Datei (z. B. `image/jpeg`)         |
| `sizeBytes`     | Int      | Dateigröße in Bytes                             |
| `patientId`     | UUID     | Zugehöriger Patient (FK)                        |
| `uploadedById`  | UUID     | Hochladender User (FK)                          |

**Beziehungen**

| Zielobjekt | Typ   | Beschreibung                          |
|------------|-------|---------------------------------------|
| `Patient`  | n : 1 | Gehört zu einem Patienten            |
| `User`     | n : 1 | Wurde von einem User hochgeladen      |

**Fachliche Verantwortung**  
DSGVO-konforme Dokumentenverwaltung. Zugriff nur über signierte URLs (Presigned URLs). Der `storagePath` wird niemals direkt an den Client weitergegeben.

---

### Task

**Zweck**  
`Task` repräsentiert eine zu erledigende Aufgabe innerhalb der Praxis – entweder patientenbezogen (z. B. „HKP einreichen") oder organisatorisch (z. B. „Gerät warten").

**Wichtigste Attribute**

| Attribut        | Typ      | Beschreibung                                        |
|-----------------|----------|-----------------------------------------------------|
| `id`            | UUID     | Primärschlüssel                                     |
| `title`         | String   | Kurzbeschreibung der Aufgabe                        |
| `description`   | String   | Ausführliche Beschreibung (optional)                |
| `status`        | String   | `OFFEN`, `IN_BEARBEITUNG`, `ERLEDIGT`, `ABGEBROCHEN` |
| `priority`      | String   | `NIEDRIG`, `MITTEL`, `HOCH`, `DRINGEND`             |
| `dueDate`       | Date     | Fälligkeitsdatum (optional)                         |
| `patientId`     | UUID     | Bezogener Patient (FK, optional)                    |
| `assignedToId`  | UUID     | Zuständiger User (FK, optional)                     |
| `createdById`   | UUID     | Ersteller (FK)                                      |
| `organizationId`| UUID     | Organisation (FK)                                   |

**Beziehungen**

| Zielobjekt     | Typ   | Beschreibung                              |
|----------------|-------|-------------------------------------------|
| `Organization` | n : 1 | Gehört zu einer Organisation              |
| `Patient`      | n : 1 | Bezogen auf einen Patienten (optional)    |
| `User`         | n : 1 | Erstellt von / zugewiesen an einen User   |
| `Reminder`     | 1 : n | Kann Erinnerungen auslösen                |

**Fachliche Verantwortung**  
Aufgaben-Management und Workflow-Steuerung. KI kann automatisch Tasks aus Patientendaten oder HKP-Statusänderungen generieren.

---

### Reminder

**Zweck**  
Ein `Reminder` ist eine zeitgesteuerte Benachrichtigung, die einen User an eine Aufgabe oder einen Patiententermin erinnert. Er kann per E-Mail, Push oder In-App ausgeliefert werden.

**Wichtigste Attribute**

| Attribut    | Typ      | Beschreibung                                      |
|-------------|----------|---------------------------------------------------|
| `id`        | UUID     | Primärschlüssel                                   |
| `message`   | String   | Erinnerungstext                                   |
| `remindAt`  | DateTime | Zeitpunkt der Benachrichtigung                    |
| `sent`      | Boolean  | Wurde die Erinnerung bereits versendet?           |
| `channel`   | String   | `EMAIL`, `PUSH`, `IN_APP`                         |
| `patientId` | UUID     | Bezogener Patient (FK, optional)                  |
| `userId`    | UUID     | Empfangender User (FK)                            |
| `taskId`    | UUID     | Bezogene Aufgabe (FK, optional)                   |

**Beziehungen**

| Zielobjekt | Typ   | Beschreibung                            |
|------------|-------|-----------------------------------------|
| `Patient`  | n : 1 | Bezogen auf einen Patienten (optional)  |
| `User`     | n : 1 | Wird an einen User gesendet             |
| `Task`     | n : 1 | Ausgelöst durch eine Aufgabe (optional) |

**Fachliche Verantwortung**  
Proaktive Kommunikation. Ein Hintergrund-Job (Cron/Queue) verarbeitet offene Reminders und markiert sie nach Versand als `sent = true`.

---

### TimelineEvent

**Zweck**  
`TimelineEvent` ist das unveränderliche Verlaufsprotokoll eines Patienten. Jede fachlich relevante Aktion (HKP-Statuswechsel, Dokumenten-Upload, Aufgabenerledigung, KI-Interaktion) erzeugt einen Eintrag. Die Timeline ist der Audit-Trail der Patientenakte.

**Wichtigste Attribute**

| Attribut         | Typ      | Beschreibung                                         |
|------------------|----------|------------------------------------------------------|
| `id`             | UUID     | Primärschlüssel                                      |
| `eventType`      | String   | z. B. `HKP_ERSTELLT`, `DOKUMENT_HOCHGELADEN`, `AUFGABE_ERLEDIGT`, `KI_ANTWORT` |
| `title`          | String   | Kurzbeschreibung des Ereignisses                     |
| `description`    | String   | Ausführliche Beschreibung (optional)                 |
| `metadata`       | JSON     | Strukturierte Zusatzdaten (z. B. geänderte Felder)   |
| `patientId`      | UUID     | Betroffener Patient (FK)                             |
| `triggeredById`  | UUID     | Auslösender User oder System-Prozess (FK, optional)  |
| `occurredAt`     | DateTime | Fachlicher Zeitpunkt des Ereignisses                 |
| `createdAt`      | DateTime | Technischer Erstellungszeitpunkt (unveränderlich)    |

**Beziehungen**

| Zielobjekt | Typ   | Beschreibung                          |
|------------|-------|---------------------------------------|
| `Patient`  | n : 1 | Gehört zur Akte eines Patienten       |
| `User`     | n : 1 | Ausgelöst durch einen User (optional) |

**Fachliche Verantwortung**  
Unveränderlich (kein Update, kein Delete). Dient als Grundlage für KI-Analysen, Audit-Anfragen und die Patienten-Timeline in der UI. `occurredAt` trennt fachliche Zeit von technischer Persistenzzeit.

---

### Knowledge

**Zweck**  
`Knowledge` speichert strukturiertes Fachwissen, das die KI für kontextbezogene Antworten nutzt (RAG – Retrieval-Augmented Generation). Einträge können Behandlungsrichtlinien, Abrechnungscodes, interne SOPs oder Patienteninformationen sein.

**Wichtigste Attribute**

| Attribut        | Typ    | Beschreibung                                          |
|-----------------|--------|-------------------------------------------------------|
| `id`            | UUID   | Primärschlüssel                                       |
| `title`         | String | Titel des Wissenseintrags                             |
| `category`      | String | z. B. `BEHANDLUNG`, `ABRECHNUNG`, `RECHTLICH`, `SOP`  |
| `content`       | Text   | Volltext des Wissenseintrags                          |
| `embedding`     | JSON   | Vektorrepräsentation für semantische Suche            |
| `source`        | String | Quelle des Eintrags (URL, Buch, internes Dokument)    |
| `organizationId`| UUID   | Zugehörige Organisation (FK)                          |
| `createdById`   | UUID   | Erstellender User (FK)                                |

**Beziehungen**

| Zielobjekt     | Typ   | Beschreibung                              |
|----------------|-------|-------------------------------------------|
| `Organization` | n : 1 | Gehört zu einer Organisation              |
| `User`         | n : 1 | Wurde von einem User erstellt             |

**Fachliche Verantwortung**  
Wissensbasis für den KI-Assistenten. Das `embedding`-Feld wird von einem Embedding-Modell befüllt und ermöglicht semantische Ähnlichkeitssuche (pgvector). Wissen ist organisationsspezifisch und nicht mandantenübergreifend teilbar.

---

## Hinweise zur Prisma-Implementierung

- Alle `id`-Felder verwenden `@id @default(uuid()) @db.Uuid`
- Alle Fremdschlüssel verwenden `@db.Uuid`
- Enums (`status`, `priority`, `type`, `channel`, `eventType`) werden als Prisma `enum` definiert
- `TimelineEvent` erhält kein `updatedAt` und keine Update-Operationen im Service-Layer
- `embedding` wird nach Einführung von `pgvector` auf `Unsupported("vector")` umgestellt
- Soft-Delete (`deletedAt DateTime?`) kann für `Patient`, `HKP` und `Document` ergänzt werden
