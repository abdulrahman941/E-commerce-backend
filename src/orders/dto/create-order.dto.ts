import { IsEnum, IsNotEmpty, IsOptional, IsString } from "class-validator";
import { RoleEnum } from "../../common/Enum/user.enum.js";
import { PaymentMethodEnum } from "../../common/Enum/order.enum.js";
import { Prop } from "@nestjs/mongoose";

export class CreateOrderDto {
    @IsString()
    @IsNotEmpty()
    shippingAddress:string
    @IsString()
    @IsOptional()
    AppliedCoupon?:string
    @IsEnum(PaymentMethodEnum)
   @IsNotEmpty()
   paymentMethod: PaymentMethodEnum;
}

