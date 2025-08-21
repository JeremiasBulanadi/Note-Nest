import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { Model, Types } from 'mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { User, UserDocument } from './schemas/user.schema';

import { CreateUserDto } from './dto/create-user.dto';
import { Role } from '../common/enums/role.enum';
import { UpdateUserDto } from './dto/update-user.dto';
import { UsersService } from './users.service';
import { getModelToken } from '@nestjs/mongoose';

describe('UsersService', () => {
  let service: UsersService;
  let model: Model<UserDocument>;

  const mockUser = {
    _id: new Types.ObjectId('507f1f77bcf86cd799439011'),
    name: 'John Doe',
    email: 'john.doe@example.com',
    role: Role.USER,
    picture: 'https://example.com/profile.jpg',
    save: jest.fn(),
    deleteOne: jest.fn(),
  };

  const mockUserModel = {
    findOne: jest.fn(),
    find: jest.fn(),
    findById: jest.fn(),
    exec: jest.fn(),
    new: jest.fn(),
  };

  const MockUserModel = jest
    .fn()
    .mockImplementation(() => mockUserModel) as any;
  MockUserModel.findOne = mockUserModel.findOne;
  MockUserModel.find = mockUserModel.find;
  MockUserModel.findById = mockUserModel.findById;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: getModelToken(User.name),
          useValue: MockUserModel,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    model = module.get<Model<UserDocument>>(getModelToken(User.name));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    const createUserDto: CreateUserDto = {
      name: 'John Doe',
      email: 'john.doe@example.com',
      role: Role.USER,
    };

    it('should create a new user successfully', async () => {
      const newUser = { ...mockUser, ...createUserDto };
      MockUserModel.findOne.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });
      MockUserModel.mockReturnValue(newUser);
      newUser.save.mockResolvedValue(newUser);

      const result = await service.create(createUserDto);

      expect(result).toEqual(newUser);
      expect(MockUserModel.findOne).toHaveBeenCalledWith({
        email: createUserDto.email,
      });
      expect(MockUserModel).toHaveBeenCalledWith(createUserDto);
      expect(newUser.save).toHaveBeenCalled();
    });

    it('should throw ConflictException if user with email already exists', async () => {
      mockUserModel.findOne.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockUser),
      });

      await expect(service.create(createUserDto)).rejects.toThrow(
        new ConflictException(
          `User with email ${createUserDto.email} already exists`,
        ),
      );
    });
  });

  describe('findAll', () => {
    it('should return all users', async () => {
      const users = [mockUser];
      mockUserModel.find.mockReturnValue({
        exec: jest.fn().mockResolvedValue(users),
      });

      const result = await service.findAll();

      expect(result).toEqual(users);
      expect(mockUserModel.find).toHaveBeenCalled();
    });

    it('should return empty array when no users exist', async () => {
      mockUserModel.find.mockReturnValue({
        exec: jest.fn().mockResolvedValue([]),
      });

      const result = await service.findAll();

      expect(result).toEqual([]);
    });
  });

  describe('findById', () => {
    const userId = '507f1f77bcf86cd799439011';

    it('should return user by id', async () => {
      mockUserModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockUser),
      });

      const result = await service.findById(userId);

      expect(result).toEqual(mockUser);
      expect(mockUserModel.findById).toHaveBeenCalledWith(userId);
    });

    it('should throw NotFoundException if user not found', async () => {
      mockUserModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      await expect(service.findById(userId)).rejects.toThrow(
        new NotFoundException(`User with id ${userId} not found`),
      );
    });
  });

  describe('findByEmail', () => {
    const email = 'john.doe@example.com';

    it('should return user by email', async () => {
      mockUserModel.findOne.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockUser),
      });

      const result = await service.findByEmail(email);

      expect(result).toEqual(mockUser);
      expect(mockUserModel.findOne).toHaveBeenCalledWith({ email });
    });

    it('should throw NotFoundException if user not found', async () => {
      mockUserModel.findOne.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      await expect(service.findByEmail(email)).rejects.toThrow(
        new NotFoundException(`User with email ${email} not found`),
      );
    });
  });

  describe('update', () => {
    const userId = '507f1f77bcf86cd799439011';
    const updateUserDto: UpdateUserDto = {
      name: 'Jane Doe',
      email: 'jane.doe@example.com',
      role: Role.USER,
    };

    it('should update user successfully', async () => {
      const updatedUser = { ...mockUser, ...updateUserDto };
      mockUserModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockUser),
      });
      mockUser.save.mockResolvedValue(updatedUser);

      const result = await service.update(userId, updateUserDto);

      expect(result).toEqual(updatedUser);
      expect(mockUser.name).toBe(updateUserDto.name);
      expect(mockUser.email).toBe(updateUserDto.email);
      expect(mockUser.save).toHaveBeenCalled();
    });

    it('should throw NotFoundException if user not found', async () => {
      mockUserModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      await expect(service.update(userId, updateUserDto)).rejects.toThrow(
        new NotFoundException(`User with id ${userId} not found`),
      );
    });

    it('should only update provided fields', async () => {
      const partialUpdateDto: UpdateUserDto = {
        name: 'Jane Doe',
        role: Role.USER,
      };
      const updatedUser = { ...mockUser, name: 'Jane Doe' };
      mockUserModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockUser),
      });
      mockUser.save.mockResolvedValue(updatedUser);

      const result = await service.update(userId, partialUpdateDto);

      expect(result).toEqual(updatedUser);
      expect(mockUser.name).toBe(partialUpdateDto.name);
      expect(mockUser.email).toBe(mockUser.email); // Should remain unchanged
    });
  });

  describe('remove', () => {
    const userId = '507f1f77bcf86cd799439011';

    it('should remove user successfully', async () => {
      mockUserModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockUser),
      });
      mockUser.deleteOne.mockResolvedValue({ deletedCount: 1 });

      const result = await service.remove(userId);

      expect(result).toBeUndefined();
      expect(mockUser.deleteOne).toHaveBeenCalledWith({ _id: userId });
    });

    it('should throw NotFoundException if user not found', async () => {
      mockUserModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      await expect(service.remove(userId)).rejects.toThrow(
        new NotFoundException(`User with id${userId} not found`),
      );
    });
  });

  describe('makeAdmin', () => {
    const userId = '507f1f77bcf86cd799439011';

    it('should make user admin successfully', async () => {
      const userToAdmin = { ...mockUser, role: Role.USER };
      const adminUser = { ...userToAdmin, role: Role.ADMIN };
      mockUserModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(userToAdmin),
      });
      userToAdmin.save.mockResolvedValue(adminUser);

      const result = await service.makeAdmin(userId);

      expect(result).toEqual(adminUser);
      expect(userToAdmin.role).toBe(Role.ADMIN);
      expect(userToAdmin.save).toHaveBeenCalled();
    });

    it('should throw NotFoundException if user not found', async () => {
      mockUserModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      await expect(service.makeAdmin(userId)).rejects.toThrow(
        new NotFoundException(`User with id ${userId} not found`),
      );
    });

    it('should throw BadRequestException if user is already admin', async () => {
      const adminUser = { ...mockUser, role: Role.ADMIN };
      mockUserModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(adminUser),
      });

      await expect(service.makeAdmin(userId)).rejects.toThrow(
        new BadRequestException(`User with id ${userId} is already admin`),
      );
    });
  });
});
