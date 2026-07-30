import { ApiError, type ApiErrorDetail } from "../../utils/api-error";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const optionalStringFields = [
  "gender",
  "street",
  "postalCode",
  "city",
  "phone",
  "email",
  "notes"
] as const;

const allowedFields = new Set([
  "firstName",
  "lastName",
  "birthDate",
  ...optionalStringFields,
  "careGrade",
  "insuranceId",
  "primaryDoctorId"
]);

export type PatientWriteInput = {
  firstName?: string;
  lastName?: string;
  birthDate?: Date;
  gender?: string | null;
  street?: string | null;
  postalCode?: string | null;
  city?: string | null;
  phone?: string | null;
  email?: string | null;
  careGrade?: number | null;
  insuranceId?: string | null;
  primaryDoctorId?: string | null;
  notes?: string | null;
};

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const requiredString = (
  body: Record<string, unknown>,
  field: "firstName" | "lastName",
  required: boolean,
  details: ApiErrorDetail[],
  output: PatientWriteInput
): void => {
  const value = body[field];
  if (value === undefined && !required) return;
  if (typeof value !== "string" || value.trim().length === 0) {
    details.push({ field, message: `${field} must be a non-empty string` });
    return;
  }
  output[field] = value.trim();
};

export const validatePatientInput = (
  value: unknown,
  mode: "create" | "update"
): PatientWriteInput => {
  if (!isObject(value)) {
    throw new ApiError(400, "VALIDATION_ERROR", "Request body must be a JSON object");
  }

  const details: ApiErrorDetail[] = [];
  const output: PatientWriteInput = {};

  for (const field of Object.keys(value)) {
    if (!allowedFields.has(field)) {
      details.push({ field, message: "Unknown field" });
    }
  }

  const required = mode === "create";
  requiredString(value, "firstName", required, details, output);
  requiredString(value, "lastName", required, details, output);

  if (value.birthDate !== undefined || required) {
    if (
      typeof value.birthDate !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(value.birthDate)
    ) {
      details.push({ field: "birthDate", message: "birthDate must use YYYY-MM-DD" });
    } else {
      const date = new Date(`${value.birthDate}T00:00:00.000Z`);
      if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value.birthDate) {
        details.push({ field: "birthDate", message: "birthDate must be a valid date" });
      } else if (date.getTime() > Date.now()) {
        details.push({ field: "birthDate", message: "birthDate cannot be in the future" });
      } else {
        output.birthDate = date;
      }
    }
  }

  for (const field of optionalStringFields) {
    const fieldValue = value[field];
    if (fieldValue === undefined) continue;
    if (fieldValue === null) {
      output[field] = null;
    } else if (typeof fieldValue !== "string") {
      details.push({ field, message: `${field} must be a string or null` });
    } else {
      output[field] = fieldValue.trim() || null;
    }
  }

  if (typeof output.email === "string" && !EMAIL_PATTERN.test(output.email)) {
    details.push({ field: "email", message: "email must be valid" });
  }

  if (value.careGrade !== undefined) {
    if (
      value.careGrade !== null &&
      (!Number.isInteger(value.careGrade) ||
        (value.careGrade as number) < 1 ||
        (value.careGrade as number) > 5)
    ) {
      details.push({ field: "careGrade", message: "careGrade must be an integer from 1 to 5 or null" });
    } else {
      output.careGrade = value.careGrade as number | null;
    }
  }

  for (const field of ["insuranceId", "primaryDoctorId"] as const) {
    const fieldValue = value[field];
    if (fieldValue === undefined) continue;
    if (fieldValue !== null && (typeof fieldValue !== "string" || !UUID_PATTERN.test(fieldValue))) {
      details.push({ field, message: `${field} must be a UUID or null` });
    } else {
      output[field] = fieldValue as string | null;
    }
  }

  if (mode === "update" && Object.keys(output).length === 0 && details.length === 0) {
    details.push({ message: "At least one writable field is required" });
  }

  if (details.length > 0) {
    throw new ApiError(400, "VALIDATION_ERROR", "Invalid patient data", details);
  }

  return output;
};
