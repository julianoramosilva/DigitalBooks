import app from './app';
import { env } from './config/env';
import { prisma } from './config/prisma';

async function bootstrap() {
  await prisma.$connect();

  const server = app.listen(env.PORT, env.HOST, () => {
    console.log(`${env.APP_NAME} running on http://${env.HOST}:${env.PORT}`);
  });

  server.on('error', (error) => {
    console.error('HTTP server error', error);
    process.exit(1);
  });
}

bootstrap().catch((error) => {
  console.error('Bootstrap error', error);
  process.exit(1);
});
