import { Transform, Type } from "class-transformer";
import { IsInt, IsMongoId, IsNotEmpty, IsNumber, IsString, Length, Min } from "class-validator";

export class CreateProductDto {
@IsString({message:"product name must be string"})
@IsNotEmpty({message:"product name is required"})
@Length(2,200)
@Transform(({value})=>value?.trim())
name:string
@Type(()=>Number)
@IsNumber({},{message:"price must be a valid number"})
@Min(1,{message:"price cannot be zero or negative value"})
price:number
@Type(()=>Number)
@IsNumber({},{message:"stock must be a valid number"})
@Min(0,{message:"stock cannot be negative value"})
@IsInt()
stock:number
@IsMongoId({message:"Invalid brand id format"})
@IsNotEmpty({message:"brand name is required"})
brand:string
@IsMongoId({message:"Invalid category id format"})
@IsNotEmpty({message:"category name is required"})
category:string
}
