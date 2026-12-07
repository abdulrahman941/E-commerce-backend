import { Controller,Post,Body, Patch, Get, UseGuards, Req} from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { CreateAuthDto } from './dto/create-auth.dto.js';
import { VerifyEmailDto } from './dto/verify-email.dto.js';
import { ResendOtpDto } from './dto/resend-otp.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { AuthGuard } from '../common/gaurds/auth.guard.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("signup")
  async register(@Body()createAuthDto:CreateAuthDto){
    const user=await this.authService.register(createAuthDto)
    return{
      success:true,
      message:"Done",
      results:user
    }
  }
  @Patch("verify-email")
  async verifyEmail(@Body()verifyEmailDto:VerifyEmailDto){
    return await this.authService.verifyEmail(verifyEmailDto)
  }
  @Patch("resend-email")
  async resendOtp(@Body()resendOtpDto:ResendOtpDto){
    return await this.authService.resendOtp(resendOtpDto)
  }
   @Post("login")
  async login(@Body()LoginDto:LoginDto){
    return await this.authService.login(LoginDto)
  }
  @Get("profile")
  @UseGuards(AuthGuard)
  getprofile(@Req()req:any){
  return {message:"Done",results:req.user}
  }

}
