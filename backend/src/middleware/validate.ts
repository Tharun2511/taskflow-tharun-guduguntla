import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import { ValidationError } from '../types/errors';

export const validate = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const fields: Record<string, string> = {};
    for (const error of errors.array()) {
      const path = (error as { path?: string }).path;
      if (path && !fields[path]) {
        fields[path] = error.msg as string;
      }
    }
    return next(new ValidationError(fields));
  }
  next();
};
