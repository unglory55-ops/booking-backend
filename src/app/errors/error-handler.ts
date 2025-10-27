import type { Request, Response, NextFunction } from 'express';
import { HttpError } from './http-error';
import { logger } from '../utils/logger';

/**
 * Единая точка для всех ошибок.
 * - Наши HttpError → отдаём их статус/сообщение.
 * - Любая другая ошибка → 500, без деталей наружу.
 * Всегда логируем с requestId (ставит pino-http) для трассировки.
 */
export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction) {
  const isHttp = err instanceof HttpError;
  const status = isHttp ? err.status : 500;
  const message = isHttp ? err.message : 'Internal Server Error';

  logger.error(
    {
      err, // в pino это пойдёт как stack/тип
      requestId: (req as any).id,
      method: req.method,
      path: req.originalUrl,
      status,
    },
    isHttp ? 'Handled error' : 'Unhandled error'
  );

  // Формат ответа — простой и предсказуемый.
  // details можно включать для dev, но наружу в prod лучше не светить.
  res.status(status).json({
    error: {
      status,
      message,
      // details: isHttp ? (err as HttpError).details : undefined
    },
  });
}
