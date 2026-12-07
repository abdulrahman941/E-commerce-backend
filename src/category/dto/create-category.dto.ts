import { Transform, TransformFnParams } from "class-transformer";
import { IsNotEmpty, IsString, Length } from "class-validator";

export class CreateCategoryDto {
    @Transform(({ value }) => String(value ?? '').trim())
    @IsString()
    @IsNotEmpty({message:"category name is required"})
    @Length(2,20,{message:"category name must be between 2 and 20 character."})
    @Transform(({value})=>value?.trim())
    name:string
    // @IsString()
    // @IsNotEmpty({message:"category logo is required"})
    // logo:string
}
