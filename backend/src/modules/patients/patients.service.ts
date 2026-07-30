import type { Patient, Prisma, PrismaClient } from "@prisma/client";
import { prisma } from "../../database/prisma";
import { ApiError } from "../../utils/api-error";
import type { PatientWriteInput } from "./patients.validation";

export type PatientService = {
  list(organizationId: string): Promise<Patient[]>;
  get(organizationId: string, id: string): Promise<Patient>;
  create(organizationId: string, input: PatientWriteInput): Promise<Patient>;
  update(organizationId: string, id: string, input: PatientWriteInput): Promise<Patient>;
  archive(organizationId: string, id: string): Promise<Patient>;
};

const patientNotFound = (): ApiError =>
  new ApiError(404, "PATIENT_NOT_FOUND", "Patient not found");

export const createPatientService = (client: PrismaClient = prisma): PatientService => {
  const ensureRelationsBelongToOrganization = async (
    organizationId: string,
    input: PatientWriteInput
  ): Promise<void> => {
    if (input.insuranceId) {
      const insurance = await client.insurance.findFirst({
        where: { id: input.insuranceId, organizationId },
        select: { id: true }
      });
      if (!insurance) {
        throw new ApiError(
          400,
          "INVALID_RELATION",
          "Insurance does not belong to this organization",
          [{ field: "insuranceId", message: "Unknown insurance for this organization" }]
        );
      }
    }

    if (input.primaryDoctorId) {
      const doctor = await client.doctor.findFirst({
        where: { id: input.primaryDoctorId, organizationId },
        select: { id: true }
      });
      if (!doctor) {
        throw new ApiError(
          400,
          "INVALID_RELATION",
          "Doctor does not belong to this organization",
          [{ field: "primaryDoctorId", message: "Unknown doctor for this organization" }]
        );
      }
    }
  };

  const findActive = async (organizationId: string, id: string): Promise<Patient> => {
    const patient = await client.patient.findFirst({
      where: { id, organizationId, isActive: true }
    });
    if (!patient) throw patientNotFound();
    return patient;
  };

  return {
    list: (organizationId) =>
      client.patient.findMany({
        where: { organizationId, isActive: true },
        orderBy: [{ lastName: "asc" }, { firstName: "asc" }]
      }),

    get: findActive,

    async create(organizationId, input) {
      await ensureRelationsBelongToOrganization(organizationId, input);
      return client.patient.create({
        data: {
          ...(input as Prisma.PatientUncheckedCreateInput),
          organizationId
        }
      });
    },

    async update(organizationId, id, input) {
      await findActive(organizationId, id);
      await ensureRelationsBelongToOrganization(organizationId, input);

      const result = await client.patient.updateMany({
        where: { id, organizationId, isActive: true },
        data: input
      });
      if (result.count === 0) throw patientNotFound();
      return findActive(organizationId, id);
    },

    async archive(organizationId, id) {
      await findActive(organizationId, id);
      const result = await client.patient.updateMany({
        where: { id, organizationId, isActive: true },
        data: { isActive: false }
      });
      if (result.count === 0) throw patientNotFound();

      const patient = await client.patient.findFirst({
        where: { id, organizationId }
      });
      if (!patient) throw patientNotFound();
      return patient;
    }
  };
};

export const patientService = createPatientService();
