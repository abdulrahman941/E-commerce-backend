import { Module } from '@nestjs/common';
import { BrandService } from './brand.service.js';
import { BrandController } from './brand.controller.js';
import { UserModel } from '../Database/models/user.model.js';
import { CategoryModel } from '../Database/models/category.model.js';
import { AuthModule } from '../auth/auth.module.js';
import { JwtService } from '@nestjs/jwt';
import { tokenService } from '../common/services/token.services.js';
import { BrandModel } from '../Database/models/brand.model.js';

@Module({
  imports:[UserModel,CategoryModel,AuthModule,BrandModel],
  controllers: [BrandController],
  providers: [BrandService,JwtService,tokenService],
})
export class BrandModule {}
