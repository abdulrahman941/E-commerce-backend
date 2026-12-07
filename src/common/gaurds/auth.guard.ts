import { Injectable, CanActivate, ExecutionContext, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { tokenService } from '../services/token.services.js';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { HUserDocument, User } from '../../Database/models/user.model.js';
import { Request } from 'express';
import { RoleEnum } from '../Enum/user.enum.js';

@Injectable()
export class AuthGuard implements CanActivate {
  
  constructor(private readonly _tokenService:tokenService,@InjectModel(User.name) private readonly _usermodel:Model<HUserDocument>){}
  
    async canActivate(context: ExecutionContext):Promise<boolean> {
    const request =context.switchToHttp().getRequest<Request>()
    const authHeader=request.headers.authorization
    if(!authHeader)throw new UnauthorizedException("Aothorization headers is missing")
    const[roleschema,token]=authHeader.split(" ")
    if(!token||roleschema.toUpperCase()!==RoleEnum.USER&&roleschema.toUpperCase()!==RoleEnum.ADMIN)throw new UnauthorizedException("Invalid authorization schema format,use USER<token> or ADMIN<token>")
    const payload=await this._tokenService.verifyToken(token,roleschema)
    const userDoc=await this._usermodel.findById(payload.sub).select("-password")
    if(!userDoc)throw new UnauthorizedException("user account no longger exists in the system")
    request["user"]=userDoc
    

    return true;
  }
}