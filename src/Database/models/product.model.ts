import { MongooseModule, Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types ,Schema as mongooseSchema} from "mongoose";


@Schema({
    timestamps:true,
    toJSON:{virtuals:true},
    toObject:{virtuals:true}

})
export class Product{
    @Prop({type:String,required:true,trim:true,minLength:2,maxLength:200})
    name:string
    @Prop({type:Number,required:true,min:0})
    price:number
    @Prop({type:Number,required:true,min:0})
    stock:number
     @Prop([{type:String,required:true}])
    images:string[]
    @Prop({type:mongooseSchema.Types.ObjectId,required:true,ref:"Category"})
    category:string
    @Prop({type:mongooseSchema.Types.ObjectId,required:true,ref:"Brand"})
    brand:string
     @Prop({type:mongooseSchema.Types.ObjectId,required:true,ref:"User"})
    createdBy:Types.ObjectId
}

export const productSchema=SchemaFactory.createForClass(Product)

export type HProductDocument=HydratedDocument<Product>
export const ProductModel=MongooseModule.forFeature([{name:Product.name,schema:productSchema}])