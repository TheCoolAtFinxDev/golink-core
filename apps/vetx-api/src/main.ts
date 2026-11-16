import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app/app.module';
import { AllExceptionsFilter } from './common/all-exceptions.filter';
import { requestIdMiddleware, securityHeadersMiddleware } from './common/request-context';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, { bodyParser: false });

  // Callers reach VetX through NPM → vetx-portal's proxy (both on private
  // addresses), or directly over the container network. Trusting only
  // private/loopback hops makes req.ip the first public address, so a
  // client-supplied X-Forwarded-For entry can't pick its own rate-limit bucket.
  app.set('trust proxy', process.env['TRUST_PROXY'] ?? 'loopback, linklocal, uniquelocal');
  app.disable('x-powered-by');

  app.use(requestIdMiddleware, securityHeadersMiddleware);
  // Webhooks from VetX are outbound only, so no route needs the raw body.
  app.useBodyParser('json', { limit: process.env['JSON_BODY_LIMIT'] ?? '1mb' });
  app.useBodyParser('urlencoded', { limit: '100kb', extended: false });

  // The portal is served same-origin (its server proxies /api), and machine
  // callers don't need CORS — so it's off unless origins are listed.
  const origins = (process.env['CORS_ORIGINS'] ?? '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);
  if (origins.length) {
    app.enableCors({ origin: origins, credentials: false, exposedHeaders: ['X-Request-Id', 'Retry-After'] });
  }

  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.useGlobalFilters(new AllExceptionsFilter());
  app.enableShutdownHooks();

  const config = new DocumentBuilder()
    .setTitle('Golink VetX')
    .setDescription('Verification-as-a-service — KYC/KYB case management, shared by Transact, Collect/Connect, and external customers')
    .setVersion('1.0')
    .addApiKey({ type: 'apiKey', name: 'X-Api-Key', in: 'header' }, 'api-key')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = Number(process.env['PORT'] ?? 4003);
  await app.listen(port);
  Logger.log(`vetx-api running on port ${port}`);
  Logger.log(`Swagger docs at http://localhost:${port}/api/docs`);
}

bootstrap();
