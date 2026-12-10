import { IsNotEmpty, IsOptional, IsString } from "class-validator";
import { RoleEnum } from "../../common/Enum/user.enum.js";

export class CreateOrderDto {
    @IsString()
    @IsNotEmpty()
    shippingAddress:string
    @IsString()
    @IsOptional()
    AppliedCoupon?:string
    paymentMethod:RoleEnum
}

