import { Module } from '@nestjs/common';
import { ReviewService } from './review.service.js';
import { ReviewController } from './review.controller.js';
import { AuthModule } from '../auth/auth.module.js';
import { tokenService } from '../common/services/token.services.js';
import { JwtService } from '@nestjs/jwt';
import { UserModel } from '../Database/models/user.model.js';
import { ProductModel } from '../Database/models/product.model.js';
import { ReviewModel } from '../Database/models/review.model.js';

@Module({
  imports:[AuthModule,UserModel,ProductModel,ReviewModel],
  controllers: [ReviewController],
  providers: [ReviewService,tokenService,JwtService],
})
export class ReviewModule {}
