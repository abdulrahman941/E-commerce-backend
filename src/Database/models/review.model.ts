import { MongooseModule, Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types ,Schema as mongooseSchema} from "mongoose";


@Schema({
    timestamps:true,
    toJSON:{virtuals:true},
    toObject:{virtuals:true}

})
export class Review{
    @Prop({type:mongooseSchema.Types.ObjectId,ref:"User",required:true})
    user:Types.ObjectId
     @Prop({type:mongooseSchema.Types.ObjectId,ref:"Product",required:true})
    product:Types.ObjectId
     @Prop({type:Number,required:true,min:1,max:5})
    rating:number
    @Prop({type:String,required:true,minLength:3,maxLength:500})
    comment:string
   
}

export const reviewSchema=SchemaFactory.createForClass(Review)
reviewSchema.index({user:1,product:1},{unique:true})
export type HReviewDocument=HydratedDocument<Review>
export const ReviewModel=MongooseModule.forFeature([{name:Review.name,schema:reviewSchema}])