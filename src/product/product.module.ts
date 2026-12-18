import { Module } from '@nestjs/common';
import { ProductService } from './product.service.js';
import { ProductController } from './product.controller.js';
import { AuthModule } from '../auth/auth.module.js';
import { tokenService } from '../common/services/token.services.js';
import { JwtService } from '@nestjs/jwt';
import { UserModel } from '../Database/models/user.model.js';
import { CategoryModel } from '../Database/models/category.model.js';
import { ProductModel } from '../Database/models/product.model.js';
import { BrandModel } from '../Database/models/brand.model.js';
import { ReviewModel } from '../Database/models/review.model.js';

@Module({
  imports:[AuthModule,UserModel,CategoryModel,ProductModel,BrandModel],
  controllers: [ProductController],
  providers: [ProductService,tokenService,JwtService],
})
export class ProductModule {}
