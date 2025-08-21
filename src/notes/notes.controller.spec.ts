import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';

import { CreateNoteDto } from './dto/create-note.dto';
import { NotesController } from './notes.controller';
import { NotesService } from './notes.service';
import { UpdateNoteDto } from './dto/update-note.dto';

describe('NotesController', () => {
  let controller: NotesController;
  let service: NotesService;

  const mockNote = {
    _id: '507f1f77bcf86cd799439011',
    title: 'Test Note',
    content: 'This is a test note content',
    owner: '507f1f77bcf86cd799439012',
    tags: ['test', 'example'],
  };

  const mockPaginatedResponse = {
    data: [mockNote],
    total: 1,
    page: 1,
    limit: 10,
  };

  const mockNotesService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findById: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [NotesController],
      providers: [
        {
          provide: NotesService,
          useValue: mockNotesService,
        },
      ],
    }).compile();

    controller = module.get<NotesController>(NotesController);
    service = module.get<NotesService>(NotesService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    const createNoteDto: CreateNoteDto = {
      title: 'Test Note',
      content: 'This is a test note content',
      tags: ['test', 'example'],
    };

    const mockRequest = {
      user: {
        _id: '507f1f77bcf86cd799439012',
      },
    };

    it('should create a new note successfully', async () => {
      mockNotesService.create.mockResolvedValue(mockNote);

      const result = await controller.create(createNoteDto, mockRequest);

      expect(result).toEqual(mockNote);
      expect(service.create).toHaveBeenCalledWith(
        mockRequest.user._id,
        createNoteDto,
      );
    });

    it('should handle creation without tags', async () => {
      const createNoteDtoWithoutTags = {
        title: 'Test Note',
        content: 'Content',
      };
      const noteWithoutTags = { ...mockNote, tags: [] };
      mockNotesService.create.mockResolvedValue(noteWithoutTags);

      const result = await controller.create(
        createNoteDtoWithoutTags,
        mockRequest,
      );

      expect(result).toEqual(noteWithoutTags);
      expect(service.create).toHaveBeenCalledWith(
        mockRequest.user._id,
        createNoteDtoWithoutTags,
      );
    });
  });

  describe('findAll', () => {
    it('should return paginated notes with default parameters', async () => {
      mockNotesService.findAll.mockResolvedValue(mockPaginatedResponse);

      const result = await controller.findAll(1, 10, '', {});

      expect(result).toEqual(mockPaginatedResponse);
      expect(service.findAll).toHaveBeenCalledWith(1, 10, []);
    });

    it('should return paginated notes with custom parameters', async () => {
      const page = 2;
      const limit = 5;
      const tags = 'work,important';
      mockNotesService.findAll.mockResolvedValue(mockPaginatedResponse);

      const result = await controller.findAll(page, limit, tags, {});

      expect(result).toEqual(mockPaginatedResponse);
      expect(service.findAll).toHaveBeenCalledWith(page, limit, [
        'work',
        'important',
      ]);
    });

    it('should handle empty tags string', async () => {
      const tags = '';
      mockNotesService.findAll.mockResolvedValue(mockPaginatedResponse);

      const result = await controller.findAll(1, 10, tags, {});

      expect(result).toEqual(mockPaginatedResponse);
      expect(service.findAll).toHaveBeenCalledWith(1, 10, []);
    });

    it('should handle single tag', async () => {
      const tags = 'work';
      mockNotesService.findAll.mockResolvedValue(mockPaginatedResponse);

      const result = await controller.findAll(1, 10, tags, {});

      expect(result).toEqual(mockPaginatedResponse);
      expect(service.findAll).toHaveBeenCalledWith(1, 10, ['work']);
    });
  });

  describe('findById', () => {
    const noteId = '507f1f77bcf86cd799439011';

    it('should return note by id', async () => {
      mockNotesService.findAll.mockResolvedValue(mockPaginatedResponse);

      const result = await controller.findById(noteId);

      expect(result).toEqual(mockPaginatedResponse);
      expect(service.findAll).toHaveBeenCalled();
    });
  });

  describe('update', () => {
    const noteId = '507f1f77bcf86cd799439011';
    const updateNoteDto: UpdateNoteDto = {
      title: 'Updated Note',
      content: 'Updated content',
      tags: ['updated', 'test'],
    };

    it('should update note successfully', async () => {
      const updatedNote = { ...mockNote, ...updateNoteDto };
      mockNotesService.update.mockResolvedValue(updatedNote);

      const result = await controller.update(noteId, updateNoteDto);

      expect(result).toEqual(updatedNote);
      expect(service.update).toHaveBeenCalledWith(noteId, updateNoteDto);
    });

    it('should throw NotFoundException when note not found', async () => {
      const notFoundError = new NotFoundException(`Note #${noteId} not found`);
      mockNotesService.update.mockRejectedValue(notFoundError);

      await expect(controller.update(noteId, updateNoteDto)).rejects.toThrow(
        NotFoundException,
      );
      expect(service.update).toHaveBeenCalledWith(noteId, updateNoteDto);
    });

    it('should throw BadRequestException when title is missing', async () => {
      const badRequestError = new BadRequestException('Title is required');
      mockNotesService.update.mockRejectedValue(badRequestError);

      await expect(controller.update(noteId, updateNoteDto)).rejects.toThrow(
        BadRequestException,
      );
      expect(service.update).toHaveBeenCalledWith(noteId, updateNoteDto);
    });

    it('should throw BadRequestException when content is missing', async () => {
      const badRequestError = new BadRequestException('Content is required');
      mockNotesService.update.mockRejectedValue(badRequestError);

      await expect(controller.update(noteId, updateNoteDto)).rejects.toThrow(
        BadRequestException,
      );
      expect(service.update).toHaveBeenCalledWith(noteId, updateNoteDto);
    });
  });

  describe('remove', () => {
    const noteId = '507f1f77bcf86cd799439011';

    it('should remove note successfully', async () => {
      mockNotesService.remove.mockResolvedValue(undefined);

      const result = await controller.remove(noteId);

      expect(result).toBeUndefined();
      expect(service.remove).toHaveBeenCalledWith(noteId);
    });

    it('should throw NotFoundException when note not found', async () => {
      const notFoundError = new NotFoundException(`Note #${noteId} not found`);
      mockNotesService.remove.mockRejectedValue(notFoundError);

      await expect(controller.remove(noteId)).rejects.toThrow(
        NotFoundException,
      );
      expect(service.remove).toHaveBeenCalledWith(noteId);
    });
  });
});
