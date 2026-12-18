import { Controller, Get, Post, Body, Patch, Param, Delete, Req, UseGuards, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { OrdersService } from './orders.service.js';
import { AuthGuard } from '../common/gaurds/auth.guard.js';
import { Types } from 'mongoose';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { ParseObjectIdPipe } from '@nestjs/mongoose';
import type{ Request } from 'express';
import type{ HUserDocument } from '../Database/models/user.model.js';
import Stripe from 'stripe';
import { AuthorizationGuard } from '../common/gaurds/roles.guard.js';
import { RoleEnum } from '../common/Enum/user.enum.js';

@Controller('orders')
@UseGuards(AuthGuard,AuthorizationGuard([RoleEnum.USER,RoleEnum.ADMIN]))
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post("checkout")
  createOrder(@Body() createOrderDto: CreateOrderDto,@Req()req:Request) {
    const userId=req.user?._id as unknown as Types.ObjectId
    return this.ordersService.createOrder(createOrderDto,userId);
  }

  //create session
  @Post("checkout/:orderId")
  async createCheckoutSession(@Param("orderId",ParseObjectIdPipe)orderId:Types.ObjectId,@Req()req:Request,user:HUserDocument):Promise<Stripe.Checkout.Session>{
   const userId=req.user?._id as unknown as Types.ObjectId
   const session=await this.ordersService.createCheckoutSession(orderId,userId)
   return session
  }

  
  
}
