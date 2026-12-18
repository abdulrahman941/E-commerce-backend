import { Controller, Get, Post, Body, Patch, Param, Delete, Req, UseGuards } from '@nestjs/common';
import { CouponService } from './coupon.service.js';
import { CreateCouponDto } from './dto/create-coupon.dto.js';
import { UpdateCouponDto } from './dto/update-coupon.dto.js';
import type { Request } from 'express';
import { Types } from 'mongoose';
import { AuthGuard } from '../common/gaurds/auth.guard.js';
import { AuthorizationGuard } from '../common/gaurds/roles.guard.js';
import { RoleEnum } from '../common/Enum/user.enum.js';

@Controller('coupon')
@UseGuards(AuthGuard,AuthorizationGuard([RoleEnum.ADMIN]))
export class CouponController {
  constructor(private readonly couponService: CouponService) {}

  @Post()
  create(@Body() createCouponDto: CreateCouponDto,@Req() req:Request) {
    const adminId=req.user?._id  as unknown as Types.ObjectId
    return this.couponService.create(createCouponDto,adminId);
  }

  @Post("validate")
  async validate(@Body("code") code:string,@Req() req:Request){
    const userId=req.user?._id as unknown as string
    return this.couponService.validate(code,userId)

  }


  @Get()
  findAll() {
    return this.couponService.findAll();
  }

  @Patch(':id')
  update(@Param('id') id:Types.ObjectId, @Body() updateCouponDto: UpdateCouponDto) {
    return this.couponService.update(id, updateCouponDto);
  }

}
