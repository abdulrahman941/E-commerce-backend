import { Module } from '@nestjs/common';
import { CartService } from './cart.service.js';
import { CartController } from './cart.controller.js';
import { UserModel } from '../Database/models/user.model.js';
import { ProductModel } from '../Database/models/product.model.js';
import { AuthModule } from '../auth/auth.module.js';
import { JwtService } from '@nestjs/jwt';
import { tokenService } from '../common/services/token.services.js';
import { CartModel } from '../Database/models/cart.model.js';

@Module({
  imports:[UserModel,ProductModel,CartModel,AuthModule],
  controllers: [CartController],
  providers: [CartService,JwtService,tokenService],
})
export class CartModule {}
