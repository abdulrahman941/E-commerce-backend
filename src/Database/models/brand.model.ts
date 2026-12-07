import { MongooseModule, Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types ,Schema as mongooseSchema} from "mongoose";


@Schema({
    timestamps:true,
    toJSON:{virtuals:true},
    toObject:{virtuals:true}

})
export class Brand{
    @Prop({type:String,required:true,unique:true,minLength:2,maxLength:20,trim:true})
    name:string
     @Prop({type:String,required:true})
    logo:string
    @Prop({type:[{type:mongooseSchema.Types.ObjectId,required:true,ref:"Category"}]})
    categories:Types.ObjectId[]
     @Prop({type:mongooseSchema.Types.ObjectId,required:true,ref:"User"})
    createdBy:Types.ObjectId
}

export const brandSchema=SchemaFactory.createForClass(Brand)

export type HBrandDocument=HydratedDocument<Brand>
export const BrandModel=MongooseModule.forFeature([{name:Brand.name,schema:brandSchema}])