import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');

  const configService = app.get(ConfigService);

  const config = new DocumentBuilder()
    .setTitle('Note Nest')
    .setDescription('The Note Nest API documentation')
    .setVersion('1.0')
    .build();

  const documentFactory = () => SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, documentFactory, {
    customSiteTitle: 'Note Nest API Docs',
    swaggerOptions: {
      filter: true,
      showRequestDuration: true,
    },
  });

  const port = configService.get<number>('PORT') ?? 3000;

  await app.listen(port);
}
bootstrap();
