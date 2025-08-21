import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';

import { CreateUserDto } from './dto/create-user.dto';
import { Role } from '../common/enums/role.enum';
import { UpdateUserDto } from './dto/update-user.dto';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

describe('UsersController', () => {
  let controller: UsersController;
  let service: UsersService;

  const mockUser = {
    _id: '507f1f77bcf86cd799439011',
    name: 'John Doe',
    email: 'john.doe@example.com',
    role: Role.USER,
    picture: 'https://example.com/profile.jpg',
  };

  const mockUsersService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findById: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
    makeAdmin: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        {
          provide: UsersService,
          useValue: mockUsersService,
        },
      ],
    }).compile();

    controller = module.get<UsersController>(UsersController);
    service = module.get<UsersService>(UsersService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    const createUserDto: CreateUserDto = {
      name: 'John Doe',
      email: 'john.doe@example.com',
      role: Role.USER,
    };

    it('should create a new user successfully', async () => {
      mockUsersService.create.mockResolvedValue(mockUser);

      const result = await controller.create(createUserDto);

      expect(result).toEqual(mockUser);
      expect(service.create).toHaveBeenCalledWith(createUserDto);
    });

    it('should throw ConflictException when user with email already exists', async () => {
      const conflictError = new ConflictException(
        'User with email john.doe@example.com already exists',
      );
      mockUsersService.create.mockRejectedValue(conflictError);

      await expect(controller.create(createUserDto)).rejects.toThrow(
        ConflictException,
      );
      expect(service.create).toHaveBeenCalledWith(createUserDto);
    });
  });

  describe('findAll', () => {
    it('should return all users', async () => {
      const users = [mockUser];
      mockUsersService.findAll.mockResolvedValue(users);

      const result = await controller.findAll();

      expect(result).toEqual(users);
      expect(service.findAll).toHaveBeenCalled();
    });

    it('should return empty array when no users exist', async () => {
      mockUsersService.findAll.mockResolvedValue([]);

      const result = await controller.findAll();

      expect(result).toEqual([]);
      expect(service.findAll).toHaveBeenCalled();
    });
  });

  describe('findById', () => {
    const userId = '507f1f77bcf86cd799439011';

    it('should return user by id', async () => {
      mockUsersService.findById.mockResolvedValue(mockUser);

      const result = await controller.findById(userId);

      expect(result).toEqual(mockUser);
      expect(service.findById).toHaveBeenCalledWith(userId);
    });

    it('should throw NotFoundException when user not found', async () => {
      const notFoundError = new NotFoundException(
        `User with id ${userId} not found`,
      );
      mockUsersService.findById.mockRejectedValue(notFoundError);

      await expect(controller.findById(userId)).rejects.toThrow(
        NotFoundException,
      );
      expect(service.findById).toHaveBeenCalledWith(userId);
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
      mockUsersService.update.mockResolvedValue(updatedUser);

      const result = await controller.update(userId, updateUserDto);

      expect(result).toEqual(updatedUser);
      expect(service.update).toHaveBeenCalledWith(userId, updateUserDto);
    });

    it('should throw NotFoundException when user not found', async () => {
      const notFoundError = new NotFoundException(
        `User with id ${userId} not found`,
      );
      mockUsersService.update.mockRejectedValue(notFoundError);

      await expect(controller.update(userId, updateUserDto)).rejects.toThrow(
        NotFoundException,
      );
      expect(service.update).toHaveBeenCalledWith(userId, updateUserDto);
    });
  });

  describe('remove', () => {
    const userId = '507f1f77bcf86cd799439011';

    it('should remove user successfully', async () => {
      const expectedMessage = `User with id ${userId} successfully deleted`;
      mockUsersService.remove.mockResolvedValue(undefined);

      const result = await controller.remove(userId);

      expect(result).toEqual({ message: expectedMessage });
      expect(service.remove).toHaveBeenCalledWith(userId);
    });

    it('should throw NotFoundException when user not found', async () => {
      const notFoundError = new NotFoundException(
        `User with id ${userId} not found`,
      );
      mockUsersService.remove.mockRejectedValue(notFoundError);

      await expect(controller.remove(userId)).rejects.toThrow(
        NotFoundException,
      );
      expect(service.remove).toHaveBeenCalledWith(userId);
    });
  });

  describe('makeAdmin', () => {
    const userId = '507f1f77bcf86cd799439011';

    it('should make user admin successfully', async () => {
      const adminUser = { ...mockUser, role: Role.ADMIN };
      mockUsersService.makeAdmin.mockResolvedValue(adminUser);

      const result = await controller.makeAdmin(userId);

      expect(result).toEqual(adminUser);
      expect(service.makeAdmin).toHaveBeenCalledWith(userId);
    });

    it('should throw NotFoundException when user not found', async () => {
      const notFoundError = new NotFoundException(
        `User with id ${userId} not found`,
      );
      mockUsersService.makeAdmin.mockRejectedValue(notFoundError);

      await expect(controller.makeAdmin(userId)).rejects.toThrow(
        NotFoundException,
      );
      expect(service.makeAdmin).toHaveBeenCalledWith(userId);
    });
  });
});
