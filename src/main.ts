import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');

  const configService = app.get(ConfigService);

  const config = new DocumentBuilder()
    .setTitle('Note Nest API')
    .setDescription(
      `
      # Note Nest API Documentation

      A comprehensive REST API for managing notes with user authentication and authorization.

      ## Features
      - **User Management**: Create, read, update, and delete users
      - **Note Management**: Create, read, update, and delete notes with ownership protection
      - **Authentication**: Google OAuth integration for secure user authentication
      - **Authorization**: Role-based access control (USER, ADMIN)
      - **Pagination**: Built-in pagination for note listings
      - **Tagging**: Organize notes with custom tags

      ## Authentication
      This API uses JWT tokens for authentication. Protected endpoints require a valid Bearer token in the Authorization header.

      ## Getting Started
      1. Use the Google OAuth endpoint to authenticate (/api/auth/google).
          It is crucial that you do this on a browser because the Google OAuth flow will not work here or on something like Postman.
      2. Retrieve the access token from the response.
      3. Include the token in the Authorization header: \`Bearer <your-token>\`
      4. Use the endpoints you want to use.

      ## Error Handling
      The API returns standard HTTP status codes and detailed error messages for debugging.
    `,
    )
    .setVersion('1.0')
    .addTag('app', 'Application status and health check endpoints')
    .addTag('auth', 'Authentication and authorization endpoints')
    .addTag('users', 'User management endpoints')
    .addTag('notes', 'Note management endpoints')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'JWT',
        description: 'Enter JWT token',
        in: 'header',
      },
      'JWT-auth', // This name here is important for references
    )
    .addServer('http://localhost:3000', 'Development server')
    .build();

  const documentFactory = () => SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, documentFactory, {
    customSiteTitle: 'Note Nest API Docs',
    customCss: `
      .swagger-ui .topbar { display: none }
      .swagger-ui .info .title { color: #2c3e50; }
      .swagger-ui .info .description { color: #34495e; }
    `,
    swaggerOptions: {
      filter: true,
      showRequestDuration: true,
      docExpansion: 'list',
      defaultModelsExpandDepth: 2,
      defaultModelExpandDepth: 2,
      displayRequestDuration: true,
      displayOperationId: false,
      tryItOutEnabled: true,
      requestInterceptor: (req) => {
        req.headers['Content-Type'] = 'application/json';
        return req;
      },
    },
  });

  const port = configService.get<number>('PORT') ?? 3000;

  await app.listen(port);
}
bootstrap();
