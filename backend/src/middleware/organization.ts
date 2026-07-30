import type { NextFunction, Request, Response } from "express";
import { ApiError } from "../utils/api-error";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export type OrganizationRequest = Request & {
  organizationId: string;
};

export const requireOrganization = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  const organizationId = req.header("x-organization-id");

  if (!organizationId || !UUID_PATTERN.test(organizationId)) {
    next(
      new ApiError(
        400,
        "INVALID_ORGANIZATION",
        "A valid x-organization-id header is required"
      )
    );
    return;
  }

  (req as OrganizationRequest).organizationId = organizationId;
  next();
};
