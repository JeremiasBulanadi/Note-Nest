import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { User, UserDocument } from './schemas/user.schema';
import { DeleteResult, Model, Types } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { Role } from 'src/common/enums/role.enum';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  create = async (createUserDto: CreateUserDto): Promise<User> => {
    const existingUser = await this.userModel
      .findOne({ email: createUserDto.email })
      .exec();

    if (existingUser) {
      throw new ConflictException(
        `User with email ${createUserDto.email} already exists`,
      );
    }

    const user = new this.userModel(createUserDto);
    return await user.save();
  };

  findAll = async (): Promise<User[]> => {
    const users = await this.userModel.find().exec();
    return users;
  };

  findById = async (id: string): Promise<User> => {
    const user = await this.userModel.findById(id).exec();
    if (!user) {
      throw new NotFoundException(`User with id ${id} not found`);
    }
    return user;
  };

  findByEmail = async (email: string): Promise<User> => {
    const user = await this.userModel.findOne({ email }).exec();
    if (!user) {
      throw new NotFoundException(`User with email ${email} not found`);
    }
    return user;
  };

  update = async (id: string, updateUserDto: UpdateUserDto): Promise<User> => {
    const user = await this.userModel.findById(id).exec();
    if (!user) {
      throw new NotFoundException(`User with id ${id} not found`);
    }

    if (updateUserDto.name) user.name = updateUserDto.name;
    if (updateUserDto.email) user.email = updateUserDto.email;
    if (updateUserDto.role) user.role = updateUserDto.role;

    return await user.save();
  };

  remove = async (id: string): Promise<undefined> => {
    const user = await this.userModel.findById(id).exec();
    if (!user) {
      throw new NotFoundException(`User with id${id} not found`);
    }
    await user.deleteOne({ _id: id });

    return;
  };

  makeAdmin = async (id: string): Promise<User> => {
    const user = await this.userModel.findById(id).exec();
    if (!user) {
      throw new NotFoundException(`User with id ${id} not found`);
    }
    if (user.role === Role.ADMIN) {
      throw new BadRequestException(`User with id ${id} is already admin`);
    }
    user.role = Role.ADMIN;
    return await user.save();
  };
}
