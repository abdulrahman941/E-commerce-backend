import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  Type,
} from '@nestjs/common';
import { Request } from 'express';
import { RoleEnum } from '../Enum/user.enum.js';

export const AuthorizationGuard = (allowedRoles: RoleEnum[] = [],): Type<CanActivate> => {
  @Injectable()
  class AuthorizationGuardMixin implements CanActivate {
    canActivate(context: ExecutionContext): boolean {
      const request = context.switchToHttp().getRequest<Request>();
      const user = request.user as { role?: RoleEnum } | undefined;

      if (!user || !allowedRoles.includes(user.role as RoleEnum)) {
        throw new ForbiddenException(
          'You are not authorized to access this resource',
        );
      }

      return true;
    }
  }

  return AuthorizationGuardMixin;
};