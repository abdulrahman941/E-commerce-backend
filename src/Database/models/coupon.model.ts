import { MongooseModule, Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types ,Schema as mongooseSchema} from "mongoose";


@Schema({
    timestamps:true,
    toJSON:{virtuals:true},
    toObject:{virtuals:true}

})
export class Coupon{
    @Prop({type:String,required:true,unique:true,uppercase:true,trim:true})
    code:string
     @Prop({type:Number,required:true,min:1,max:100})
    discountPercentage:number
    @Prop({type:Date,required:true})
    expireyDate:Date
    @Prop({type:Number,required:true,min:1,dafault:100})
    maxUsage:number
    @Prop({type:Number,default:0,min:0})
    usedCount:number
    @Prop({type:[{type:mongooseSchema.Types.ObjectId}],default:[]})
    usedBy:Types.ObjectId[]
     @Prop({type:mongooseSchema.Types.ObjectId,required:true,ref:"User"})
    createdBy:Types.ObjectId
}

export const CouponSchema=SchemaFactory.createForClass(Coupon)

export type HCouponDocument=HydratedDocument<Coupon>
export const CouponModel=MongooseModule.forFeature([{name:Coupon.name,schema:CouponSchema}])