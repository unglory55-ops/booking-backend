import { config as dotenv } from 'dotenv';
import { z } from 'zod';

dotenv(); // загрузка .env

const Url = z.string().url('CORS_ORIGINS: каждый origin должен быть валидным URL');

const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z
    .string()
    .default('4000')
    .transform(Number)
    .refine((n) => n > 0 && n < 65536, 'Invalid port'),
  CORS_ORIGINS: z
    .string()
    .default('http://localhost:4001')
    .transform((s) => s.split(',').map((x) => x.trim()))
    .pipe(z.array(Url)),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
});

const parsed = EnvSchema.safeParse(process.env);

if (!parsed.success) {
  // одна читабельная ошибка при старте, не даём приложению жить в «неизвестной» конфигурации
  console.error('❌ Invalid environment variables:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const ENV = parsed.data;
