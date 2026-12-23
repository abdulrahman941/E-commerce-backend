import { MongooseModule, Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types ,Schema as mongooseSchema} from "mongoose";
import { OrderStatusEnum, PaymentMethodEnum } from "../../common/Enum/order.enum.js";

@Schema({_id:false})
export class OrderItem{
    @Prop({type:mongooseSchema.Types.ObjectId,ref:"Product",required:true})
    product:Types.ObjectId
    @Prop({type:Number,required:true})
    quantity:number
    @Prop({type:Number,required:true})
    priceSnapshot:number

}
@Schema({
    timestamps:true,
    toJSON:{virtuals:true},
    toObject:{virtuals:true}

})
export class Order{
    @Prop({type:mongooseSchema.Types.ObjectId,ref:"User",required:true})
    user:Types.ObjectId
     @Prop({type:[OrderItem],required:true})
    items:OrderItem[]
    @Prop({required:true,type:Number})
    subTotal:number
     @Prop({type:Number,default:0})
    discountAmount:number
    @Prop({type:Number,required:true})
    finalTotal:number
    @Prop({type:String,Required:true,enum:Object.values(OrderStatusEnum),default:OrderStatusEnum.PENDING})
    status:string
    @Prop({type:String,required:true})
    shippingAddress:string
    @Prop({type:mongooseSchema.Types.ObjectId,ref:"Coupon"})
    AppliedCoupon:string
    @Prop({
    type: String,
    enum: Object.values(PaymentMethodEnum),
    required: true,
    })
    paymentMethod: PaymentMethodEnum;
    createdAt:Date
    updatedAt:Date
    @Prop({ type: String, default: null })
    stripeSessionId?: string | null;
}

export const orderSchema=SchemaFactory.createForClass(Order)

export type HOrderDocument=HydratedDocument<Order>
export const OrderModel=MongooseModule.forFeature([{name:Order.name,schema:orderSchema}])