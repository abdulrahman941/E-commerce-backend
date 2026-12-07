import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { Model, Types } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { HOrderDocument, Order } from '../Database/models/order.model.js';
import { Cart, HCartDocument } from '../Database/models/cart.model.js';
import { HProductDocument, Product } from '../Database/models/product.model.js';
import { Coupon, HCouponDocument } from '../Database/models/coupon.model.js';
import { OrderStatusEnum } from '../common/Enum/order.enum.js';

@Injectable()
export class OrdersService {
  constructor(@InjectModel(Order.name)private readonly _orderModel:Model<HOrderDocument>,
  @InjectModel(Cart.name)private readonly _cartModel:Model<HCartDocument>,
  @InjectModel(Product.name)private readonly _productModel:Model<HProductDocument>,
  @InjectModel(Coupon.name)private readonly _couponModel:Model<HCouponDocument>

){}
  
 async createOrder(createOrderDto: CreateOrderDto, userId: Types.ObjectId) {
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
const order=new this._orderModel({user:userId,items:orderItems,subTotal:calculatedSubTotal,discountAmount,finalTotal,shippingAddress:createOrderDto.shippingAddress,AppliedCoupon:targetCoupon?._id||null,status:OrderStatusEnum.PENDING})
await order.save()
cart.items=[]
cart.totalPrice=0
await cart.save()
return order

}
}
