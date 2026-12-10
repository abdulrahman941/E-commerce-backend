import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { resolve } from 'node:path';
import { AuthModule } from './auth/auth.module.js';
import {MongooseModule} from '@nestjs/mongoose'
import { Connection, connection } from 'mongoose';
import { connected } from 'node:process';
import { MailModule } from './mail/mail.module.js';
import { LoggerMiddleware } from './common/moddlewares/logger.middleware.js';
import { AuthController } from './auth/auth.controller.js';
import { CategoryModule } from './category/category.module.js';
import { BrandModule } from './brand/brand.module.js';
import { ProductModule } from './product/product.module.js';
import { CartModule } from './cart/cart.module.js';
import { ReviewModule } from './review/review.module.js';
import { CouponModule } from './coupon/coupon.module.js';
import { OrdersModule } from './orders/orders.module.js';
import { PaymentService } from './common/services/payment/payment.service.js';
export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: 
  [ConfigModule.forRoot({
    envFilePath:resolve("./config/dev.env"),
    isGlobal:true,
  }),
  MongooseModule.forRootAsync({
    imports:[ConfigModule],
    useFactory:async(configService:ConfigService)=>({
      uri:configService.get<string>("DB_URI"),
      onConnectionCreate:(connection:Connection)=>{
        connection.on("connected",()=>console.log("Database mongoose connected successfully"))
      },
    }),
    inject:[ConfigService],
  }),
    // Distributed tracing, auto-correlated logs, request/job metrics, error
    // telemetry, alarms, and more — out of the box. Sign up at https://observe.nestjs.com
    ObserveModule.forRoot({
      appKey: 'YOUR_APP_KEY',
      appSecret: 'YOUR_APP_SECRET',
      serviceId: 'e-commerce-app',
    }),
    AuthModule,
    MailModule,
    CategoryModule,
    BrandModule,
    ProductModule,
    CartModule,
    ReviewModule,
    CouponModule,
    OrdersModule,
  ],
 
  controllers: [AppController],
  providers: [AppService, PaymentService],
})
export class AppModule  implements NestModule{
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware).forRoutes(AuthController)
  }
}
