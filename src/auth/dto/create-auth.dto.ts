import { Transform } from "class-transformer";
import { IsEmail, IsEnum, IsNotEmpty, IsOptional, IsString, Length, Matches } from "class-validator";
import { GenderEnum, RoleEnum } from "../../common/Enum/user.enum.js";

export class CreateAuthDto {
    @IsString()
    @IsNotEmpty()
    @Length(2,20,{message:"firstName must be between 2 and 20 charcter long"})
    firstName:string
    @IsString()
    @IsNotEmpty()
    @Length(2,20,{message:"lastName must be between 2 and 20 charcter long"})
    lastName:string
    @IsEmail({},{message:"please provide a valid email format"})
    @IsNotEmpty()
    @Transform(({value})=>value?.toLowerCase().trim())
    email:string
    @IsString()
    @IsNotEmpty({message:"password is requird"})
    password:string
    @IsEnum(GenderEnum,{message:"provided value is not gender value"})
    @IsOptional()
    gender?:GenderEnum
    @IsString()
    @IsNotEmpty({ message: "please enter the phone number" })
    @Matches(/^(?:\+20|0)?1[0125]\d{8}$/, {
    message: "enter the correct Egyptian number forexample:01011111111",
  })
    phone:string

    @IsEnum(RoleEnum,{message:"provided value is not role value"})
    @IsOptional()
    role?:RoleEnum
    
}
