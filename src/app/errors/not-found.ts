// src/app/errors/not-found.ts
import type { Request, Response, NextFunction } from 'express';
import { NotFoundError } from './http-error';

/**
 * Последний before errorHandler: любые неизвестные маршруты
 * конвертируем в единый NotFoundError → дальше поймает errorHandler.
 */
export function notFoundHandler(req: Request, _res: Response, next: NextFunction) {
  next(new NotFoundError(`Route ${req.method} ${req.originalUrl} not found`));
}
