import { Module } from '@nestjs/common';
import { CategoryService } from './category.service.js';
import { CategoryController } from './category.controller.js';
import { CategoryModel } from '../Database/models/category.model.js';
import { UserModel } from '../Database/models/user.model.js';
import { AuthModule } from '../auth/auth.module.js';
import { tokenService } from '../common/services/token.services.js';
import { JwtService } from '@nestjs/jwt';

@Module({
  imports:[CategoryModel,UserModel,AuthModule],
  controllers: [CategoryController],
  providers: [CategoryService,tokenService,JwtService],
})
export class CategoryModule {}
