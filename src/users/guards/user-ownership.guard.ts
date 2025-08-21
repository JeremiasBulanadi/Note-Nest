import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { UsersService } from '../users.service';
import { Role } from 'src/common/enums/role.enum';

@Injectable()
export class UserOwnershipGuard implements CanActivate {
  constructor(private readonly userService: UsersService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const currentUser = request.user;
    const userId = request.params.id;

    if (currentUser.role === Role.ADMIN) return true;

    const user = await this.userService.findById(userId);

    if (!user) {
      throw new ForbiddenException('User not found');
    }

    if (user._id.toString() !== currentUser._id.toString()) {
      throw new ForbiddenException('You cannot update this user');
    }

    return true;
  }
}
