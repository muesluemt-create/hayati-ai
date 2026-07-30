import { Router } from "express";
import { healthRouter } from "./health.routes";
import { usersRouter } from "../modules/users/users.routes";
import {
  createPatientsRouter,
  patientService,
  type PatientService
} from "../modules/patients";

export const createApiRouter = (
  patients: PatientService = patientService
): Router => {
  const router = Router();

  router.use(healthRouter);
  router.use(usersRouter);
  router.use(createPatientsRouter(patients));

  return router;
};

export const apiRouter = createApiRouter();
