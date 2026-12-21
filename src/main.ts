import 'dotenv/config'
import 'reflect-metadata'
import { BadRequestException, Logger, ValidationPipe } from '@nestjs/common'
import type { ValidationError } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import { AppModule } from './app.module'

function collectValidationMessages(errors: ValidationError[], parent = ''): string[] {
  return errors.flatMap((error) => {
    const path = parent ? `${parent}.${error.property}` : error.property
    const own = error.constraints ? Object.values(error.constraints) : []
    const children = error.children?.length ? collectValidationMessages(error.children, path) : []
    return [...own, ...children]
  })
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule)

  app.setGlobalPrefix('api/v1')
  app.enableCors({
    origin: (process.env.CORS_ORIGINS ?? 'http://localhost:5173')
      .split(',')
      .map((origin) => origin.trim()),
    credentials: true,
  })
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      exceptionFactory: (errors) =>
        new BadRequestException(collectValidationMessages(errors).join(' ') || 'Data tidak valid.'),
    }),
  )

  const port = Number(process.env.PORT ?? 3000)
  await app.listen(port)
  Logger.log(`API siap di http://localhost:${port}/api/v1`, 'Bootstrap')
}

void bootstrap()
