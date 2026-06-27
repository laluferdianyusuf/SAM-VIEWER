import { Request, Response, NextFunction } from "express";
import { z } from "zod";

export function validate(schema: z.ZodType) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse({
      body: req.body,
      query: req.query,
      params: req.params,
    });

    if (!result.success) {
      const message = result.error.issues
        .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
        .join("; ");

      res.status(400).json({
        status: false,
        status_code: 400,
        message,
      });
      return;
    }

    req.validated = result.data as Record<string, unknown>;
    next();
  };
}

const credentialEnum = z.enum(["Operator", "Admin", "Superadmin"]);

const loginBody = z.object({
  username: z.string().trim().min(1, "username is required"),
  password: z.string().min(1, "password is required"),
  credential: credentialEnum,
});

const registerBody = z.object({
  username: z.string().trim().min(1, "username is required"),
  password: z.string().min(8, "password must be at least 8 characters"),
  credential: credentialEnum.optional(),
});

const userIdParam = z.object({
  userId: z.string().trim().min(1, "userId is required"),
});

const samIdParam = z.object({
  samId: z.string().trim().min(1, "samId is required"),
});

const deviceIdParam = z.object({
  deviceId: z.string().trim().min(1, "deviceId is required"),
});

const paginationQuery = z.object({
  page: z.string().optional(),
  limit: z.string().optional(),
});

const createScheduleBody = z.object({
  samIds: z.array(z.string().trim().min(1)).min(1, "samIds is required"),
  startTime: z.string().trim().min(1, "startTime is required"),
  type: z.enum(["daily", "12h"]),
});

const stopScheduleBody = z.object({
  samIds: z.array(z.string().trim().min(1)).min(1, "samIds is required"),
});

const configureRaspiBody = z.object({
  speed_limit: z.coerce.number().min(0, "speed_limit must be >= 0"),
  record: z.coerce.number().min(0).optional(),
});

const calibrationPreviewBody = z.object({
  rawSpeed: z.coerce.number().positive("rawSpeed must be > 0"),
  factor: z.coerce.number().optional(),
  offset: z.coerce.number().optional(),
  actualSpeed: z.coerce.number().min(0).optional(),
  rawSpeed2: z.coerce.number().positive().optional(),
  actualSpeed2: z.coerce.number().min(0).optional(),
});

const calibrationUpdateBody = z.object({
  factor: z.coerce.number().optional(),
  offset: z.coerce.number().optional(),
  rawSpeed: z.coerce.number().positive().optional(),
  actualSpeed: z.coerce.number().min(0).optional(),
  rawSpeed2: z.coerce.number().positive().optional(),
  actualSpeed2: z.coerce.number().min(0).optional(),
});

const createLocationBody = z.object({
  loc: z.string().trim().min(1, "loc is required"),
});

const locationIdParam = z.object({
  id: z.coerce.number().int().positive("id must be a positive integer"),
});

export const schemas = {
  login: z.object({ body: loginBody }),
  register: z.object({ body: registerBody }),
  userIdParam: z.object({ params: userIdParam }),
  samIdParam: z.object({ params: samIdParam }),
  deviceIdParam: z.object({ params: deviceIdParam }),
  paginationQuery: z.object({ query: paginationQuery }),
  dataBySam: z.object({ params: samIdParam, query: paginationQuery }),
  createSchedule: z.object({ body: createScheduleBody }),
  stopSchedule: z.object({ body: stopScheduleBody }),
  configureRaspi: z.object({
    params: samIdParam,
    body: configureRaspiBody,
  }),
  calibrationPreview: z.object({
    body: calibrationPreviewBody,
  }),
  calibrationUpdate: z.object({
    params: samIdParam,
    body: calibrationUpdateBody,
  }),
  calibrationSam: z.object({ params: samIdParam }),
  createLocation: z.object({ body: createLocationBody }),
  locationIdParam: z.object({ params: locationIdParam }),
};
