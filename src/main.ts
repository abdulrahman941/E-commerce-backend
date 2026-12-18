import { NestFactory } from '@nestjs/core';
import { AppModule, ObserveInstrument } from './app.module.js';
import { ValidationPipe } from '@nestjs/common';
import { TransformInterceptor } from './common/interceotors/transform.interceptor.js';
import { LoggerInterceptor } from './common/interceotors/Logger.interceptor.js';

async function bootstrap() {
  
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
    logger:["error"]
  });
  app.useGlobalPipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true, 
    transform: true,
  }),
);
app.enableCors({
  origin: ['http://localhost:3000', 'https://e-commerce-backend-one-lovat.vercel.app'],
  credentials: true,
});
  app.useGlobalInterceptors(new TransformInterceptor(),new LoggerInterceptor()),

  await app.listen(Number(process.env.PORT),()=>{
    console.log(`application is running on http://127..0.0.1:${process.env.port}`);
    
  });
}
bootstrap().catch((err) => {
  console.error(err);
  process.exit(1);
});