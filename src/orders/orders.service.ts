import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { Model, Types } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { HOrderDocument, Order } from '../Database/models/order.model.js';
import { Cart, HCartDocument } from '../Database/models/cart.model.js';
import { HProductDocument, Product } from '../Database/models/product.model.js';
import { Coupon, HCouponDocument } from '../Database/models/coupon.model.js';
import { OrderStatusEnum, PaymentMethodEnum } from '../common/Enum/order.enum.js';
import type { HUserDocument } from '../Database/models/user.model.js';
import { PaymentService } from '../common/services/payment/payment.service.js';
import Stripe from 'stripe';
interface PopulatedUser {
  _id: Types.ObjectId | string;
  username?: string;
  email?: string;
}
export interface OrderDocument {
  _id: Types.ObjectId | string;
  user?: Types.ObjectId | PopulatedUser | string;
  items?: Array<{
    product: Types.ObjectId | Record<string, unknown>;
    quantity: number;
  }>;
  totalPrice?: number;
  status?: string;
}
@Injectable()
export class OrdersService {
  constructor(@InjectModel(Order.name)private readonly _orderModel:Model<HOrderDocument>,
  @InjectModel(Cart.name)private readonly _cartModel:Model<HCartDocument>,
  @InjectModel(Product.name)private readonly _productModel:Model<HProductDocument>,
  @InjectModel(Coupon.name)private readonly _couponModel:Model<HCouponDocument>,
  private readonly paymentService:PaymentService

){}
  
 async createOrder(createOrderDto: CreateOrderDto,userId: Types.ObjectId) {
  // 1- Fetch user cart
  const cart = await this._cartModel.findOne({ user: userId.toString() });
  if (!cart || cart.items.length === 0) {
    throw new BadRequestException(
      'Your checkout pipeline failed: cart is currently empty',
    );
  }

  const orderItems: any[] = [];
  let calculatedSubTotal = 0;
for (const item of cart.items) {
    const dbproduct = await this._productModel.findById(item.product);
    if (!dbproduct) {
      throw new NotFoundException(`checkout aborted. product id no longer exists `);
    }

    if (dbproduct.stock < item.quantity) {
      throw new BadRequestException(`Insufficient stock. Only ${dbproduct.stock} units available`);
    }

    calculatedSubTotal += dbproduct.price * item.quantity;

    orderItems.push({
      product: item.product,
      quantity: item.quantity,
      priceSnapshot: dbproduct.price,
    });
  }
let discountAmount=0
let targetCoupon:HCouponDocument|null=null
if(createOrderDto.AppliedCoupon){
targetCoupon=await this._couponModel.findOne({code:createOrderDto.AppliedCoupon.toUpperCase().trim()})
  if(!targetCoupon)throw new NotFoundException("oops! coupon is Invalid or expired")
  if(new Date()>targetCoupon.expireyDate) throw new BadRequestException("oops! coupon is Invalid or expired")
  if(targetCoupon.usedCount>=targetCoupon.maxUsage)throw new BadRequestException("oops! coupon is Invalid or expired")
  discountAmount=(calculatedSubTotal*targetCoupon.discountPercentage)/100
}
const finalTotal=calculatedSubTotal-discountAmount
if(targetCoupon){
  await this._couponModel.findByIdAndUpdate(targetCoupon._id,{$inc:{usedCount:1},$push:{usedBy:userId}})
}
const order=new this._orderModel({user:userId,items:orderItems,subTotal:calculatedSubTotal,discountAmount,finalTotal,shippingAddress:createOrderDto.shippingAddress,AppliedCoupon:targetCoupon?._id||null,status: createOrderDto.paymentMethod === PaymentMethodEnum.CASH 
    ? OrderStatusEnum.SHIPPED
    : OrderStatusEnum.PENDING, // أو حالة تانية لو فيزا زي AWAITING_PAYMENT
  paymentMethod: createOrderDto.paymentMethod,})
  console.log('order before save:', order.toObject(), 'paths:', Object.keys(this._orderModel.schema.paths));
await order.save()
cart.items=[]
cart.totalPrice=0
await cart.save()
return order

}

async createCheckoutSession(orderId:Types.ObjectId,userId:Types.ObjectId):Promise<Stripe.Checkout.Session>{
  const order=await this._orderModel.findOne({
    _id:orderId,
    user:userId,
    status:OrderStatusEnum.PENDING,
    paymentMethod:PaymentMethodEnum.CARD,
  }).populate([{path:'user'},{path:'AppliedCoupon'}])
  if(!order)throw new NotFoundException("order not found")
  const amount=order.finalTotal ?? order.subTotal ?? 0
  const line_items=[{
    price_data:{
      currency:"egp",
      product_data:{
        name:`Order ${(order.user as unknown as HUserDocument).firstName} `,
        description:`payment for order on address ${order.shippingAddress}`
      },
      unit_amount:amount*100,
    },
    quantity:1,
  }]
  const session=await this.paymentService.checkoutSession({
    customer_email:(order.user as unknown as HUserDocument).email,
    line_items:line_items,
    mode:"payment",
    discounts:[],
    metadata:{orderId:orderId.toString()},
  })
  return session
}
async getLatestOrderForUser(userId: Types.ObjectId) {
  const order = await this._orderModel
    .findOne({ user: userId })
    .sort({ createdAt: -1 })
    .populate([
      { path: 'items.product', select: 'name price' },
      { path: 'AppliedCoupon', select: 'code discountPercentage' },
    ])
    .lean();

  if (!order) {
    throw new NotFoundException('Order not found');
  }

  return {
    ok: true,
    order: {
      status: order.status,
      paymentMethod: order.paymentMethod,
      shippingAddress: order.shippingAddress,
      subTotal: order.subTotal,
      discountAmount: order.discountAmount ?? 0,
      finalTotal: order.finalTotal,
      coupon: order.AppliedCoupon ?? null,
      createdAt: order.createdAt,
      items: (order.items || []).map((item: any) => ({
        name: item.product?.name ?? null,
        quantity: item.quantity,
        priceSnapshot: item.priceSnapshot,
      })),
    },
  };
}

  async getOrderDetails(userId: string, orderId: string, role?: string) {
  if (!Types.ObjectId.isValid(orderId)) {
    throw new BadRequestException('Invalid order id');
  }

  const order = await this._orderModel
    .findById(orderId)
    .populate('items.product', 'name price images stock')
    .populate('user', 'username email')
    .lean<OrderDocument | null>();

  if (!order) {
    throw new NotFoundException('Order not found');
  }

  const rawUser = order.user;
  let orderOwnerId = '';

  if (typeof rawUser === 'object' && rawUser !== null && '_id' in rawUser) {
    orderOwnerId = rawUser._id.toString();
  } else if (rawUser !== undefined && rawUser !== null) {
    orderOwnerId = rawUser.toString();
  }

  const isAdmin = (role ?? '').toUpperCase() === 'ADMIN';
  if (!isAdmin && orderOwnerId !== userId.toString()) {
    throw new ForbiddenException('You are not allowed to access this order');
  }

  return {
    success: true,
    data: order,
  };
}
async getAllOrders(userId: string, role?: string) {
  const filter = role === 'admin' ? {} : { user: userId }; // عدل اسم الفيلد user لو مسميه userId في الـ Schema

  const orders = await this._orderModel
    .find(filter)
    .sort({ createdAt: -1 }) // عشان الأحدث يظهر الأول
    .exec();

  return orders;
}
}