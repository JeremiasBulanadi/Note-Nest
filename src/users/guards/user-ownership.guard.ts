import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';

import { Role } from 'src/common/enums/role.enum';
import { UsersService } from '../users.service';

@Injectable()
export class UserOwnershipGuard implements CanActivate {
  constructor(private readonly userService: UsersService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const { user: currentUser, params } = request;

    if (currentUser.role === Role.ADMIN) {
      return true;
    }

    const userId = params.id;
    const user = await this.userService.findById(userId);

    if (!user) {
      throw new ForbiddenException('User not found');
    }

    if (!currentUser._id) {
      throw new ForbiddenException('You cannot update this user');
    }

    if (user._id.toString() !== currentUser._id.toString()) {
      throw new ForbiddenException('You cannot update this user');
    }

    return true;
  }
}
