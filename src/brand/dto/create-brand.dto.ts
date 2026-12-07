import { Transform } from "class-transformer";
import { IsArray, IsMongoId, isMongoId, IsNotEmpty, IsString, Length } from "class-validator";

export class CreateBrandDto {

    @IsString()
    @IsNotEmpty({message:"brand name is required"})
    @Length(2,20,{message:"brand name must be between 2 and 30 character."})
    @Transform(({value})=>value?.trim())
    name:string
    @IsArray({message:"category must be as an array"})
    @IsMongoId({each:true,message:"each category id must be a valid mongodb objectId"})
    @IsNotEmpty({message:"at least one category id must be exists"})
    @Transform(({value})=>{
        if(typeof value==="string"){
        try {
            return JSON.parse(value)
        } catch {
            return value
        }
    }
        return value

})
    categories:[string]
}
