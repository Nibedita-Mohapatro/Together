import { NestFactory } from '@nestjs/core';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import { Logger, ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AllExceptionsFilter } from './common/filters/http-exception.filter';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule);

  const configService = app.get(ConfigService);
  const port = configService.get<number>('app.port', 4000);
  const apiPrefix = configService.get<string>('app.apiPrefix', '/api/v1');
  const corsOrigin = configService.get<string | string[]>('app.corsOrigin', 'http://localhost:3000');

  if (process.env.SERVE_WEB === 'true') {
    const dir = resolve(__dirname, '../../web');
    const next = createRequire(resolve(dir, 'package.json'))('next');
    const web = next({ dir, dev: false });
    await web.prepare();
    const handle = web.getRequestHandler();
    app.use((req, res, nextMiddleware) => {
      if (req.path === apiPrefix || req.path.startsWith(apiPrefix + '/') ||
          req.path.startsWith('/socket.io/') || req.path.startsWith('/docs')) {
        return nextMiddleware();
      }
      return handle(req, res).catch(nextMiddleware);
    });
  }

  // Enable CORS with explicit origin support
  app.enableCors({
    origin: process.env.SERVE_WEB === 'true' ? false : true,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
  });

  // Global prefix for all API endpoints
  app.setGlobalPrefix(apiPrefix.replace(/^\//, ''));

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: false,
    }),
  );

  // Global Exception Filter
  app.useGlobalFilters(new AllExceptionsFilter());

  // Swagger OpenAPI Documentation
  const swaggerConfig = new DocumentBuilder()
    .setTitle('Together ♡ API')
    .setDescription('Authoritative REST & WebSocket backend for Together social gaming platform')
    .setVersion('0.1.0')
    .addTag('Health', 'System and database health checks')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('docs', app, document);

  // Enable graceful shutdown hooks
  app.enableShutdownHooks();

  await app.listen(port);
  logger.log(`Together ♡ API is running on: http://localhost:${port}/${apiPrefix.replace(/^\//, '')}`);
  logger.log(`Health endpoint: http://localhost:${port}/${apiPrefix.replace(/^\//, '')}/health`);
  logger.log(`Database health endpoint: http://localhost:${port}/${apiPrefix.replace(/^\//, '')}/health/db`);
  logger.log(`Swagger documentation: http://localhost:${port}/docs`);
}

bootstrap().catch((err) => {
  console.error('Fatal error starting Together API:', err);
  process.exit(1);
});
