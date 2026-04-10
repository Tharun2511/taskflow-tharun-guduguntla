import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { UnauthorizedError } from '../types/errors';

export interface JwtPayload {
  user_id: string;
  email: string;
  iat: number;
  exp: number;
}

export const authenticate = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return next(new UnauthorizedError());
  }

  const token = header.slice(7);
  const secret = process.env.JWT_SECRET;
  if (!secret) return next(new UnauthorizedError());

  try {
    const payload = jwt.verify(token, secret) as JwtPayload;
    req.user = payload;
    next();
  } catch {
    next(new UnauthorizedError());
  }
};
