import { Controller, Post, Body, Param,Req, UseGuards, Get, Header, Query, NotFoundException } from '@nestjs/common';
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
@UseGuards(AuthGuard,AuthorizationGuard([RoleEnum.USER,RoleEnum.ADMIN]))
@Controller('orders')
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
// GET /orders/success  (بدون orderId أو session_id)
  @Get('success')
  @UseGuards(/* AuthGuard بتاعك */)
  successDetails(@Req() req: any) {
    return this.ordersService.getLatestOrderForUser(req.user._id);
  }

  // GET /orders/cancel  (لو حابب الفرونت يجيب نفس بيانات آخر طلب عند الإلغاء)
  @Get('cancel')
  @UseGuards(/* AuthGuard بتاعك */)
  cancelDetails(@Req() req: any) {
    return this.ordersService.getLatestOrderForUser(req.user._id);
  }
  @Get() // أو @Get('all-orders') لو عايز الـ URL يكون /orders/all-orders
getAllOrders(@Req() req: Request) {
  const user = req.user as { _id?: { toString(): string }; id?: string; role?: string };
  const userId = user._id?.toString() ?? user.id ?? '';

  return this.ordersService.getAllOrders(userId, user.role);
}
@Get(':orderId')
  getOrderDetails(
    @Req() req: Request,
    @Param('orderId') orderId: string,
  ) {
    const user = req.user as { _id?: { toString(): string }; id?: string; role?: string };
    const userId = user._id?.toString() ?? user.id ?? '';

    return this.ordersService.getOrderDetails(
      userId,
      orderId,
      user.role,
    );
  }
 
} 



