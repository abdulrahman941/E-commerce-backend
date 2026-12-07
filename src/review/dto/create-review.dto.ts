import { IsMongoId, IsNotEmpty, IsString,Length, Max, Min } from "class-validator";

export class CreateReviewDto {
@IsMongoId({message:"invalid product reference id"})
@IsNotEmpty({message:"product id is required"})
product:string
@Min(1,{message:"rating must be at least 1"})
@Max(5,{message:"rating must be at most 5"})
rating:number
@IsString()
@IsNotEmpty({message:"comment id is required"})
@Length(3,500)
comment:string


}
