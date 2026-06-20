import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';
import { sendError } from '../utils/response.util';

type RequestPart = 'body' | 'params' | 'query';

interface ValidationTarget {
  body?: ZodSchema;
  params?: ZodSchema;
  query?: ZodSchema;
}

export function validate(schemas: ValidationTarget) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const parts: RequestPart[] = ['body', 'params', 'query'];

    for (const part of parts) {
      const schema = schemas[part];
      if (!schema) continue;

      const result = schema.safeParse(req[part]);
      if (!result.success) {
        const issues = (result.error as ZodError).issues;
        const details = issues.map((e) => ({
          field: e.path.join('.'),
          message: e.message,
        }));
        sendError(res, 400, 'VALIDATION_ERROR', details[0]?.message ?? 'Validation failed', details);
        return;
      }

      // Express 5 makes req.query and req.params read-only; only body can be reassigned.
      // For body, we write back to pick up Zod coercions (e.g. default values).
      if (part === 'body') {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        req.body = result.data;
      }
    }

    next();
  };
}
