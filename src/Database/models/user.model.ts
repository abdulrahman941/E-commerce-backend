import { MongooseModule, Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { GenderEnum, RoleEnum } from "../../common/Enum/user.enum.js";
import { HydratedDocument } from "mongoose";
import { hash } from "../../common/secuity/hash.js";


@Schema({
    timestamps:true,
    toJSON:{virtuals:true},
    toObject:{virtuals:true}

})
export class User{
    @Prop({type:String,required:true,minLength:2,maxLength:20,trim:true})
    firstName:string
    @Prop({type:String,required:true,minLength:2,maxLength:20,trim:true})
    lastName:string
    //virtual
    username:string
    @Prop({type:String,required:true,unique:true,lowercase:true,trim:true})
    email:string
     @Prop({type:Date})
    confirmEmail:Date
     @Prop({type:String,default:undefined})
    confirmEmailOTP:string|undefined
    @Prop({type:Date,default:undefined})
    otpExpiresAt:Date|undefined
    @Prop({type:String,required:true})
    //function(this:any)=>{return this.provider===providerEnum.Google} -->for social-login
    password:string
    @Prop({type:String,enum:{values:Object.values(GenderEnum),message:`{VALUE} is not a valid gender`},default:GenderEnum.MALE})
    gender:string
    @Prop({type:String})
    phone:string
    @Prop({type:String,enum:{values:Object.values(RoleEnum),message:`{VALUE} is not a valid role`},default:RoleEnum.USER})
    role:string
    @Prop({Type:String})
    profilesPic:string
    @Prop({Type:[String]})
    coverPic:[string]
}

export const userschema=SchemaFactory.createForClass(User)
userschema.pre("save",async function(){
    if(this.isModified("password")){
        this.password=await hash(this.password)
    }
})
userschema.virtual("username").get(function(this:any){
    return this.firstName+" "+this.lastName
}).set(function(this:any,value:string){
    const[firstName,lastName]=value.split(" ")||[]
    this.firstName=firstName
    this.lastName=lastName
})

export type HUserDocument=HydratedDocument<User>
export const UserModel=MongooseModule.forFeature([{name:User.name,schema:userschema}])