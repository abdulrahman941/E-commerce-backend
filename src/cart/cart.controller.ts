import { Body, Controller, Get, Param, Patch, Post, Req, UseGuards} from '@nestjs/common';
import { CartService } from './cart.service.js';
import { AuthGuard } from '../common/gaurds/auth.guard.js';
import type { Request } from 'express';
import { AddToCartDto } from './dto/create-cart.dto.js';
import { Types } from 'mongoose';
import { AuthorizationGuard } from '../common/gaurds/roles.guard.js';
import { RoleEnum } from '../common/Enum/user.enum.js';

@Controller('cart')
@UseGuards(AuthGuard,AuthorizationGuard([RoleEnum.USER,RoleEnum.ADMIN]))
export class CartController {
  constructor(private readonly cartService: CartService) {}

 @Post("add")
 async addToCart(@Req() req:Request,@Body() dto:AddToCartDto){
  const userId=req.user?._id as unknown as string
  return this.cartService.addToCart(userId,dto)
 }

@Get()
 async getCart(@Req() req:Request){
  const userId=req.user?._id as unknown as string
  return this.cartService.getCart(userId)
 }

 @Patch("item/:productId")
 async removeItem(@Req() req:Request,@Param("productId") productId:string){
  const userId=req.user?._id as unknown as string
  return this.cartService.removeItem(userId,productId)
 }
}
