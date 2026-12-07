import { Module } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { AuthController } from './auth.controller.js';
import { UserModel } from '../Database/models/user.model.js';
import { MailModule } from '../mail/mail.module.js';
import { tokenService } from '../common/services/token.services.js';
import { JwtService } from '@nestjs/jwt';

@Module({
  imports:[UserModel,MailModule],
  controllers: [AuthController],
  providers: [AuthService,tokenService,JwtService],
})
export class AuthModule {}
