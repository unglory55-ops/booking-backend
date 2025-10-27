import { buildApp } from './app/server/buildApp';

const PORT = Number(process.env.PORT ?? 4000);

async function bootstrap() {
  const app = buildApp();
  app.listen(PORT, () => {
    console.log(`[http] сервер запущен http://localhost:${PORT}`);
  });
}

bootstrap().catch((err) => {
  console.error('[http] ошибка запуска:', err);
  process.exit(1);
});
