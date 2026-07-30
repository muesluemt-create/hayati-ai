# Hayati AI Backend

## Setup

1. Install Node.js and npm.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start PostgreSQL via Docker:
   ```bash
   npm run db:start
   ```
4. Generate Prisma client:
   ```bash
   npx prisma generate
   ```
5. Run migrations:
   ```bash
   npx prisma migrate dev --name init
   ```
6. Start the server:
   ```bash
   npm run dev
   ```

To stop the database container:
```bash
npm run db:stop
```

## Endpoints

- GET /api/health
- GET /api/users
- POST /api/users
- GET /api/patients
- GET /api/patients/:id
- POST /api/patients
- PATCH /api/patients/:id
- DELETE /api/patients/:id

## Patienten-API

Alle Patienten-Endpunkte benötigen bis zur Einführung der Authentifizierung
einen gültigen UUID-Header:

```http
x-organization-id: 11111111-1111-4111-8111-111111111111
```

Die `organizationId` wird nicht aus dem Request-Body übernommen. Listen-,
Detail-, Änderungs- und Archivierungszugriffe werden immer auf diesen Mandanten
begrenzt. Archivierte Patienten (`isActive: false`) erscheinen nicht mehr in
Listen- und Detailabfragen. `DELETE` löscht keinen Datensatz physisch.

### Patient anlegen

```http
POST /api/patients
Content-Type: application/json
x-organization-id: 11111111-1111-4111-8111-111111111111

{
  "firstName": "Aylin",
  "lastName": "Yilmaz",
  "birthDate": "1985-04-12",
  "gender": "female",
  "street": "Musterstraße 1",
  "postalCode": "89073",
  "city": "Ulm",
  "phone": "+49 731 123456",
  "email": "aylin@example.de",
  "careGrade": 2,
  "insuranceId": null,
  "primaryDoctorId": null,
  "notes": "Kontakt bevorzugt am Vormittag"
}
```

Pflichtfelder beim Anlegen sind `firstName`, `lastName` und `birthDate`.
`birthDate` verwendet das Format `YYYY-MM-DD`; `careGrade` ist, falls gesetzt,
eine ganze Zahl von 1 bis 5. Referenzierte Versicherungen und Ärzte müssen zum
gleichen Mandanten gehören.

### Patient bearbeiten oder archivieren

```http
PATCH /api/patients/:id
Content-Type: application/json
x-organization-id: 11111111-1111-4111-8111-111111111111

{
  "careGrade": 3,
  "city": "Neu-Ulm"
}
```

```http
DELETE /api/patients/:id
x-organization-id: 11111111-1111-4111-8111-111111111111
```

### Antwort- und Fehlerformat

Erfolgreiche Antworten verwenden:

```json
{
  "data": {}
}
```

Fehler verwenden einheitlich:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid patient data",
    "details": [
      {
        "field": "birthDate",
        "message": "birthDate must use YYYY-MM-DD"
      }
    ]
  }
}
```

## Tests

```bash
npm test
```
