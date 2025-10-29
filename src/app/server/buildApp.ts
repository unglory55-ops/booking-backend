import express, { Express } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';

import { ENV } from '../config/env';
import { rootRouter } from '../routes';

import { notFoundHandler } from '../errors/not-found';
import { errorHandler } from '../errors/error-handler';

import { requestLogger } from '../middlewares/request-logger';
import { badJsonGuard } from '../middlewares/bad-json-guard';
import { globalLimiter } from '../middlewares/rate-limits';

/**
 * buildApp — функция, которая:
 * 1) создаёт экземпляр Express (это и есть "app"),
 * 2) подключает глобальные middleware (здесь — helmet),
 * 3) регистрирует базовые маршруты (health),
 * 4) возвращает готовый app без запуска порта.
 *
 * Зачем так: тестам и другим модулям нужно уметь получить настроенное приложение
 * (чтобы вызывать его через supertest), не поднимая реальный HTTP-порт.
 */

export function buildApp(): Express {
  // 1) создаём экземпляр приложения
  const app = express();

  // 2) глобальный middleware безопасности — helmet
  //    Под капотом добавляет безопасные HTTP-заголовки (X-DNS-Prefetch-Control,
  //    X-Frame-Options, X-Content-Type-Options и др.), снижая риск XSS/clickjacking.
  app.use(helmet());

  // ---- CORS: разрешаем только белый список, плюс инструменты без Origin (Postman/CLI) ----
  app.use(
    cors({
      origin: (origin, cb) => {
        // 1) Нет заголовка Origin — это не браузер (например, curl/Postman) → разрешаем
        if (!origin) return cb(null, true);

        // 2) Есть Origin — проверяем его в белом списке
        if (ENV.CORS_ORIGINS.includes(origin)) return cb(null, true);

        // 3) Иначе — отклоняем
        cb(new Error(`CORS: origin "${origin}" is not allowed`));
      },
      credentials: true, // позволяем куки/авторизацию (понадобится для refresh-токенов)
      // опционально: явно перечислим методы/заголовки
      methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
      exposedHeaders: [], // сюда можно добавить, если нужно "подсветить" кастомные заголовки клиенту
    })
  );

  // Важно: обработка preflight-запросов OPTIONS автоматически делает сам пакет cors.
  // JSON: парсим только application/json, лимит 2 МБ
  app.use(express.json({ limit: '2mb' }));

  // URL-encoded: поддержка простых HTML-форм (application/x-www-form-urlencoded)
  app.use(express.urlencoded({ extended: true }));

  app.use(globalLimiter);

  app.use(requestLogger);

  // 3) простой "зонд живости" — пригодится для быстрой проверки и будущего деплоя
  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });
  app.get('/version', (_req, res) => {
    const { version, name } = require('../../../package.json');
    res.json({ name, version });
  });

  app.use('/', rootRouter);

  app.use(notFoundHandler);
  app.use(badJsonGuard);
  app.use(errorHandler);

  // 4) возвращаем сконфигурированное приложение
  return app;
}
