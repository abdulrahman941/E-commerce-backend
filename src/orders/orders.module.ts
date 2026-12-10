import { Module } from '@nestjs/common';
import { OrdersService } from './orders.service.js';
import { OrdersController } from './orders.controller.js';
import { UserModel } from '../Database/models/user.model.js';
import { CartModel } from '../Database/models/cart.model.js';
import { ProductModel } from '../Database/models/product.model.js';
import { CouponModel } from '../Database/models/coupon.model.js';
import { OrderModel } from '../Database/models/order.model.js';
import { AuthModule } from '../auth/auth.module.js';
import { tokenService } from '../common/services/token.services.js';
import { JwtService } from '@nestjs/jwt';
import { PaymentService } from '../common/services/payment/payment.service.js';

@Module({
  imports:[UserModel,CartModel,ProductModel,CouponModel,OrderModel,AuthModule],
  controllers: [OrdersController],
  providers: [OrdersService,tokenService,JwtService,PaymentService],
})
export class OrdersModule {}
