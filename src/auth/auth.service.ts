import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { HUserDocument, User } from '../Database/models/user.model.js';
import { compare, hash } from '../common/secuity/hash.js';
import { MailService } from '../mail/mail.service.js';
import { VerifyEmailDto } from './dto/verify-email.dto.js';
import { CreateAuthDto } from './dto/create-auth.dto.js';
import { ResendOtpDto } from './dto/resend-otp.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { JwtService } from '@nestjs/jwt';
import { tokenService } from '../common/services/token.services.js';

@Injectable()
export class AuthService {
  constructor(@InjectModel(User.name) private readonly _userModel:Model<HUserDocument>,private readonly _mailService:MailService,private readonly _jwtService:JwtService,private readonly _tokenService:tokenService)
  {}
  async register(createAuthDto:CreateAuthDto):Promise<HUserDocument>{
   const existinguser=await this._userModel.findOne({email:createAuthDto.email})
   if(existinguser)throw new ConflictException("an acount with email address already exist")
    //generate otp --> not exist email
    const otp=Math.floor(100000+Math.random()*900000).toString()
    const hashedOTP=await hash(otp)
    const expireTime=new Date()
    expireTime.setMinutes(expireTime.getMinutes()+5)//5 min
    //hashed passeord for hook
    // const hashedpassword=await hash(createAuthDto.password)
    const newuser=await this._userModel.create({
      ...createAuthDto,
      // password:hashedpassword,
      confirmEmailOTP:hashedOTP,
      otpExpiresAt:expireTime,
    })
const saveduser=await newuser.save()
//send email
this._mailService.sendVerificationOtp(saveduser.email,otp)

return saveduser


  }
   async verifyEmail(verifyEmailDto:VerifyEmailDto):Promise<{message:string}>{
  const user=await this._userModel.findOne({email:verifyEmailDto.email})
  if(!user)throw new NotFoundException("not account recorded match this email address")
  if(user.confirmEmail)throw new BadRequestException("this email account has been already confirmed")
  if(!user.confirmEmailOTP ||!await compare(verifyEmailDto.confirmEmailOTP,user.confirmEmailOTP as string))throw new BadRequestException("this code provided is in incorrect")
  if(new Date > user.otpExpiresAt!)throw new BadRequestException("this verification code has expired,please resend otp again")
    user.confirmEmail=new Date()
  user.confirmEmailOTP=undefined
  user.otpExpiresAt=undefined
  await user.save()
return {message:"your email address has been successfully verified"}
  }
  async resendOtp(resendOtpDto:ResendOtpDto):Promise<{message:string}>{
    const{email}=resendOtpDto
    const user=await this._userModel.findOne({email})
  if(!user)throw new NotFoundException("not account recorded match this email address")
  if(user.confirmEmail)throw new BadRequestException("this email account has been already confirmed")
    const otp=Math.floor(100000+Math.random()*900000).toString()
    const hashedOTP=await hash(otp)
    const newexpireTime=new Date()
    newexpireTime.setMinutes(newexpireTime.getMinutes()+5)//5 min
    user.confirmEmailOTP=hashedOTP
    user.otpExpiresAt=newexpireTime
    await user.save()
    await this._mailService.sendVerificationOtp(user.email,otp)
   return {message:"A fresh verification code has been successfully dispatched to your index"}
  }
  async login(loginDto:LoginDto):Promise<{message:string,token:string}>{
    const{email,password}=loginDto
    const user=await this._userModel.findOne({email,confirmEmail:{$exists:true}})
  if(!user)throw new NotFoundException("user not found")
  if(!compare(password,user.password)) throw new BadRequestException("Invalid email or password")
  const token=await this._tokenService.generateToken(user._id,user.role)
return {message:"Done",token}
  
  }
  
}
