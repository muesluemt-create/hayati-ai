import express from "express";
import { createApiRouter } from "./api";
import { patientService, type PatientService } from "./modules/patients";
import { apiErrorHandler } from "./utils/api-error";

export type AppDependencies = {
  patientService?: PatientService;
};

export const createApp = (
  dependencies: AppDependencies = {}
): express.Express => {
  const app = express();

  app.use(express.json());
  app.use(
    "/api",
    createApiRouter(dependencies.patientService ?? patientService)
  );
  app.use(apiErrorHandler);

  return app;
};
