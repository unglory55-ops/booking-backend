import { Router } from 'express';

import { authLimiter } from '../middlewares/rate-limits';

// Это корневой роутер всего приложения.
// На него будем вешать "технические" корни и namespace /api.
export const rootRouter = Router();

/**
 * Простой корневой ответ — проверка, что маршрутизация подключена.
 * GET /
 */
rootRouter.get('/', (_req, res) => {
  res.json({ message: 'Meeting Rooms API' });
});

/**
 * Namespace для всех API-модулей.
 * Ниже подключим роутеры модулей: /api/auth, /api/rooms, /api/bookings.
 */
const apiRouter = Router();
rootRouter.use('/api', apiRouter);

// --- Заглушки модулей, чтобы сразу проверить, что всё работает --- //
const authRouter = Router();
authRouter.post('/login', authLimiter, (req, res) =>
  res.json({ message: 'login attempt recorded' })
);
authRouter.post('/register', authLimiter, (req, res) =>
  res.json({ message: 'register attempt recorded' })
);

const roomsRouter = Router();
roomsRouter.get('/ping', (_req, res) => res.json({ ok: true, mod: 'rooms' }));

const bookingsRouter = Router();
bookingsRouter.get('/ping', (_req, res) => res.json({ ok: true, mod: 'bookings' }));

// Подключаем модульные роутеры под своим префиксом
apiRouter.use('/auth', authRouter);
apiRouter.use('/rooms', roomsRouter);
apiRouter.use('/bookings', bookingsRouter);

/**
 * Дальше, когда пойдём в реальные модули, эти три заглушки
 * вынесем в свои файлы:
 *  - src/app/modules/auth/http.ts
 *  - src/app/modules/rooms/http.ts
 *  - src/app/modules/bookings/http.ts
 * и подключим их здесь через import.
 */
