import type { ErrorRequestHandler } from 'express';
import { BadRequestError } from '../errors/http-error';

/**
 * Перехватывает SyntaxError от express.json(), чтобы не превращать его в 500.
 * Должен быть ПЕРЕД общим errorHandler.
 */
export const badJsonGuard: ErrorRequestHandler = (err, _req, _res, next) => {
  const isSyntax = err instanceof SyntaxError && 'status' in err && (err as any).status === 400;
  const looksLikeJson = typeof (err as any).body === 'string';
  if (isSyntax && looksLikeJson) {
    return next(new BadRequestError('Ошибка в JSON body'));
  }
  next(err);
};
