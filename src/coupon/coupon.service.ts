import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateCouponDto } from './dto/create-coupon.dto.js';
import { UpdateCouponDto } from './dto/update-coupon.dto.js';
import { Model, Types } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { Coupon, HCouponDocument } from '../Database/models/coupon.model.js';

@Injectable()
export class CouponService {
  constructor(@InjectModel(Coupon.name)private readonly _couponModel:Model<HCouponDocument>){}
  
 async  create(createCouponDto: CreateCouponDto,adminId:Types.ObjectId) {
    const cleanCode=createCouponDto.code.toUpperCase().trim()
    const existing=await this._couponModel.exists({code:cleanCode})
    if(existing)throw new ConflictException("a coupon with this code alreadt exists")
      const newCoupon=new this._couponModel({
    ...createCouponDto,
    code:cleanCode,
    createdBy:adminId
    })
    return (await newCoupon.save()).populate("createdBy","email -_id")
  }
async validate(code:string,userId:string){
  const coupon=await this._couponModel.findOne({code:code.toUpperCase().trim()})
  if(!coupon)throw new NotFoundException("oops! coupon is Invalid or expired")
  if(new Date()>coupon.expireyDate) throw new BadRequestException("oops! coupon is Invalid or expired")
  if(coupon.usedCount>=coupon.maxUsage)throw new BadRequestException("oops! coupon is Invalid or expired")
  // const user=userId.toString()
  const hasUsed=coupon.usedBy.map((id)=>id.toString()===userId)
  if(hasUsed) throw new BadRequestException("oops! coupon is Invalid or expired")
  return coupon
}

  findAll() {
    return this._couponModel.find().populate("createdBy","email -_id")
  }

  async update(id:Types.ObjectId, updateCouponDto: UpdateCouponDto) {
    const updatedCoupon=await this._couponModel.findByIdAndUpdate(id,updateCouponDto,{returnDocument:"after"})
    if(!updatedCoupon)throw new NotFoundException("Coupon not found")
    return updatedCoupon
  }

}
