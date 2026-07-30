import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import { after, before, test } from "node:test";
import type { Patient } from "@prisma/client";
import type { Server } from "node:http";
import { createApp } from "../../app";
import { ApiError } from "../../utils/api-error";
import type { PatientService } from "./patients.service";
import type { PatientWriteInput } from "./patients.validation";

const ORG_A = "11111111-1111-4111-8111-111111111111";
const ORG_B = "22222222-2222-4222-8222-222222222222";
const PATIENT_ID = "33333333-3333-4333-8333-333333333333";

const store = new Map<string, Patient>();

const notFound = (): ApiError =>
  new ApiError(404, "PATIENT_NOT_FOUND", "Patient not found");

const fakeService: PatientService = {
  async list(organizationId) {
    return [...store.values()].filter(
      (patient) => patient.organizationId === organizationId && patient.isActive
    );
  },
  async get(organizationId, id) {
    const patient = store.get(id);
    if (!patient || patient.organizationId !== organizationId || !patient.isActive) {
      throw notFound();
    }
    return patient;
  },
  async create(organizationId, input) {
    const now = new Date();
    const patient = {
      id: PATIENT_ID,
      organizationId,
      firstName: input.firstName!,
      lastName: input.lastName!,
      birthDate: input.birthDate!,
      gender: input.gender ?? null,
      street: input.street ?? null,
      postalCode: input.postalCode ?? null,
      city: input.city ?? null,
      phone: input.phone ?? null,
      email: input.email ?? null,
      careGrade: input.careGrade ?? null,
      insuranceId: input.insuranceId ?? null,
      primaryDoctorId: input.primaryDoctorId ?? null,
      notes: input.notes ?? null,
      isActive: true,
      createdAt: now,
      updatedAt: now
    } satisfies Patient;
    store.set(patient.id, patient);
    return patient;
  },
  async update(organizationId, id, input) {
    const patient = await this.get(organizationId, id);
    const updated = {
      ...patient,
      ...input,
      updatedAt: new Date()
    } as Patient;
    store.set(id, updated);
    return updated;
  },
  async archive(organizationId, id) {
    const patient = await this.get(organizationId, id);
    const archived = { ...patient, isActive: false, updatedAt: new Date() };
    store.set(id, archived);
    return archived;
  }
};

let server: Server;
let baseUrl: string;

before(async () => {
  server = createApp({ patientService: fakeService }).listen(0);
  await new Promise<void>((resolve) => server.once("listening", resolve));
  const address = server.address() as AddressInfo;
  baseUrl = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  await new Promise<void>((resolve, reject) =>
    server.close((error) => (error ? reject(error) : resolve()))
  );
});

const request = (
  path: string,
  organizationId: string,
  init: RequestInit = {}
): Promise<Response> =>
  fetch(`${baseUrl}${path}`, {
    ...init,
    headers: {
      "content-type": "application/json",
      "x-organization-id": organizationId,
      ...init.headers
    }
  });

test("creates and reads a patient for its organization", async () => {
  const createResponse = await request("/api/patients", ORG_A, {
    method: "POST",
    body: JSON.stringify({
      firstName: "Aylin",
      lastName: "Yilmaz",
      birthDate: "1985-04-12",
      city: "Ulm",
      careGrade: 2
    })
  });
  assert.equal(createResponse.status, 201);
  const created = (await createResponse.json()) as { data: Patient };
  assert.equal(created.data.organizationId, ORG_A);
  assert.equal(created.data.firstName, "Aylin");

  const getResponse = await request(`/api/patients/${PATIENT_ID}`, ORG_A);
  assert.equal(getResponse.status, 200);
  const found = (await getResponse.json()) as { data: Patient };
  assert.equal(found.data.id, PATIENT_ID);
});

test("updates a patient", async () => {
  const response = await request(`/api/patients/${PATIENT_ID}`, ORG_A, {
    method: "PATCH",
    body: JSON.stringify({ city: "Neu-Ulm", careGrade: 3 })
  });
  assert.equal(response.status, 200);
  const result = (await response.json()) as { data: Patient };
  assert.equal(result.data.city, "Neu-Ulm");
  assert.equal(result.data.careGrade, 3);
});

test("prevents access from another organization", async () => {
  const detailResponse = await request(`/api/patients/${PATIENT_ID}`, ORG_B);
  assert.equal(detailResponse.status, 404);

  const listResponse = await request("/api/patients", ORG_B);
  assert.equal(listResponse.status, 200);
  const list = (await listResponse.json()) as { data: Patient[] };
  assert.deepEqual(list.data, []);

  const patchResponse = await request(`/api/patients/${PATIENT_ID}`, ORG_B, {
    method: "PATCH",
    body: JSON.stringify({ city: "Berlin" })
  });
  assert.equal(patchResponse.status, 404);
});

test("archives instead of deleting a patient", async () => {
  const deleteResponse = await request(`/api/patients/${PATIENT_ID}`, ORG_A, {
    method: "DELETE"
  });
  assert.equal(deleteResponse.status, 200);
  const archived = (await deleteResponse.json()) as { data: Patient };
  assert.equal(archived.data.isActive, false);
  assert.equal(store.has(PATIENT_ID), true);

  const getResponse = await request(`/api/patients/${PATIENT_ID}`, ORG_A);
  assert.equal(getResponse.status, 404);
});

test("returns a consistent validation error", async () => {
  const response = await request("/api/patients", ORG_A, {
    method: "POST",
    body: JSON.stringify({ firstName: "", birthDate: "not-a-date" })
  });
  assert.equal(response.status, 400);
  const result = (await response.json()) as {
    error: { code: string; message: string; details: unknown[] };
  };
  assert.equal(result.error.code, "VALIDATION_ERROR");
  assert.ok(Array.isArray(result.error.details));
});
