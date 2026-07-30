import { Router } from "express";
import { requireOrganization, type OrganizationRequest } from "../../middleware";
import { ApiError } from "../../utils/api-error";
import { patientService, type PatientService } from "./patients.service";
import { validatePatientInput } from "./patients.validation";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const patientId = (value: string): string => {
  if (!UUID_PATTERN.test(value)) {
    throw new ApiError(400, "INVALID_PATIENT_ID", "Patient id must be a UUID");
  }
  return value;
};

const organizationId = (req: unknown): string =>
  (req as OrganizationRequest).organizationId;

export const createPatientsRouter = (
  service: PatientService = patientService
): Router => {
  const router = Router();

  router.use("/patients", requireOrganization);

  router.get("/patients", async (req, res, next) => {
    try {
      const patients = await service.list(organizationId(req));
      res.status(200).json({ data: patients });
    } catch (error) {
      next(error);
    }
  });

  router.get("/patients/:id", async (req, res, next) => {
    try {
      const patient = await service.get(
        organizationId(req),
        patientId(req.params.id)
      );
      res.status(200).json({ data: patient });
    } catch (error) {
      next(error);
    }
  });

  router.post("/patients", async (req, res, next) => {
    try {
      const patient = await service.create(
        organizationId(req),
        validatePatientInput(req.body, "create")
      );
      res.status(201).json({ data: patient });
    } catch (error) {
      next(error);
    }
  });

  router.patch("/patients/:id", async (req, res, next) => {
    try {
      const patient = await service.update(
        organizationId(req),
        patientId(req.params.id),
        validatePatientInput(req.body, "update")
      );
      res.status(200).json({ data: patient });
    } catch (error) {
      next(error);
    }
  });

  router.delete("/patients/:id", async (req, res, next) => {
    try {
      const patient = await service.archive(
        organizationId(req),
        patientId(req.params.id)
      );
      res.status(200).json({ data: patient });
    } catch (error) {
      next(error);
    }
  });

  return router;
};

export const patientsRouter = createPatientsRouter();
