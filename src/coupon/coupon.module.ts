import { Module } from '@nestjs/common';
import { CouponService } from './coupon.service.js';
import { CouponController } from './coupon.controller.js';
import { UserModel } from '../Database/models/user.model.js';
import { CouponModel } from '../Database/models/coupon.model.js';
import { tokenService } from '../common/services/token.services.js';
import { JwtService } from '@nestjs/jwt';
import { AuthModule } from '../auth/auth.module.js';

@Module({
  imports:[UserModel,CouponModel,AuthModule],
  controllers: [CouponController],
  providers: [CouponService,tokenService,JwtService],
})
export class CouponModule {}
