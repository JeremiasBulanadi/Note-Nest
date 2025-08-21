import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Model, Types } from 'mongoose';
import { Note, NoteDocument } from './schemas/note.schema';
import { Test, TestingModule } from '@nestjs/testing';

import { CreateNoteDto } from './dto/create-note.dto';
import { NotesService } from './notes.service';
import { UpdateNoteDto } from './dto/update-note.dto';
import { getModelToken } from '@nestjs/mongoose';

describe('NotesService', () => {
  let service: NotesService;
  let model: Model<NoteDocument>;

  const mockNote = {
    _id: new Types.ObjectId('507f1f77bcf86cd799439011'),
    title: 'Test Note',
    content: 'This is a test note content',
    owner: new Types.ObjectId('507f1f77bcf86cd799439012'),
    tags: ['test', 'example'],
    save: jest.fn(),
    deleteOne: jest.fn(),
  };

  const mockNoteModel = {
    new: jest.fn(),
    find: jest.fn(),
    findById: jest.fn(),
    skip: jest.fn(),
    limit: jest.fn(),
    countDocuments: jest.fn(),
    exec: jest.fn(),
  };

  const MockNoteModel = jest
    .fn()
    .mockImplementation(() => mockNoteModel) as any;
  MockNoteModel.new = mockNoteModel.new;
  MockNoteModel.find = mockNoteModel.find;
  MockNoteModel.findById = mockNoteModel.findById;
  MockNoteModel.countDocuments = mockNoteModel.countDocuments;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NotesService,
        {
          provide: getModelToken(Note.name),
          useValue: MockNoteModel,
        },
      ],
    }).compile();

    service = module.get<NotesService>(NotesService);
    model = module.get<Model<NoteDocument>>(getModelToken(Note.name));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    const userId = '507f1f77bcf86cd799439012';
    const createNoteDto: CreateNoteDto = {
      title: 'Test Note',
      content: 'This is a test note content',
      tags: ['test', 'example'],
    };

    it('should create a new note successfully', async () => {
      const newNote = { ...mockNote, ...createNoteDto, owner: userId };
      MockNoteModel.mockReturnValue(newNote);
      newNote.save.mockResolvedValue(newNote);

      const result = await service.create(userId, createNoteDto);

      expect(result).toEqual(newNote);
      expect(MockNoteModel).toHaveBeenCalledWith({
        ...createNoteDto,
        owner: userId,
      });
      expect(newNote.save).toHaveBeenCalled();
    });

    it('should create note without tags', async () => {
      const createNoteDtoWithoutTags = {
        title: 'Test Note',
        content: 'Content',
      };
      const newNote = {
        ...mockNote,
        ...createNoteDtoWithoutTags,
        owner: userId,
        tags: [],
      };
      MockNoteModel.mockReturnValue(newNote);
      newNote.save.mockResolvedValue(newNote);

      const result = await service.create(userId, createNoteDtoWithoutTags);

      expect(result).toEqual(newNote);
      expect(MockNoteModel).toHaveBeenCalledWith({
        ...createNoteDtoWithoutTags,
        owner: userId,
      });
    });
  });

  describe('findAll', () => {
    it('should return paginated notes without filters', async () => {
      const notes = [mockNote];
      const total = 1;
      const page = 1;
      const limit = 10;

      MockNoteModel.find.mockReturnValue({
        skip: jest.fn().mockReturnValue({
          limit: jest.fn().mockReturnValue({
            exec: jest.fn().mockResolvedValue(notes),
          }),
        }),
      });
      MockNoteModel.countDocuments.mockReturnValue({
        exec: jest.fn().mockResolvedValue(total),
      });

      const result = await service.findAll(page, limit);

      expect(result).toEqual({
        data: notes,
        total,
        page,
        limit,
      });
      expect(MockNoteModel.find).toHaveBeenCalledWith({});
    });

    it('should return paginated notes with tag filters', async () => {
      const notes = [mockNote];
      const total = 1;
      const page = 1;
      const limit = 10;
      const tags = ['test', 'important'];

      MockNoteModel.find.mockReturnValue({
        skip: jest.fn().mockReturnValue({
          limit: jest.fn().mockReturnValue({
            exec: jest.fn().mockResolvedValue(notes),
          }),
        }),
      });
      MockNoteModel.countDocuments.mockReturnValue({
        exec: jest.fn().mockResolvedValue(total),
      });

      const result = await service.findAll(page, limit, tags);

      expect(result).toEqual({
        data: notes,
        total,
        page,
        limit,
      });
      expect(MockNoteModel.find).toHaveBeenCalledWith({ tags: { $all: tags } });
    });

    it('should handle empty tags array', async () => {
      const notes = [mockNote];
      const total = 1;
      const page = 1;
      const limit = 10;
      const tags: string[] = [];

      MockNoteModel.find.mockReturnValue({
        skip: jest.fn().mockReturnValue({
          limit: jest.fn().mockReturnValue({
            exec: jest.fn().mockResolvedValue(notes),
          }),
        }),
      });
      MockNoteModel.countDocuments.mockReturnValue({
        exec: jest.fn().mockResolvedValue(total),
      });

      const result = await service.findAll(page, limit, tags);

      expect(result).toEqual({
        data: notes,
        total,
        page,
        limit,
      });
      expect(MockNoteModel.find).toHaveBeenCalledWith({});
    });

    it('should use default pagination values', async () => {
      const notes = [mockNote];
      const total = 1;

      MockNoteModel.find.mockReturnValue({
        skip: jest.fn().mockReturnValue({
          limit: jest.fn().mockReturnValue({
            exec: jest.fn().mockResolvedValue(notes),
          }),
        }),
      });
      MockNoteModel.countDocuments.mockReturnValue({
        exec: jest.fn().mockResolvedValue(total),
      });

      const result = await service.findAll();

      expect(result).toEqual({
        data: notes,
        total,
        page: 1,
        limit: 10,
      });
    });
  });

  describe('findById', () => {
    const noteId = '507f1f77bcf86cd799439011';

    it('should return note by id', async () => {
      MockNoteModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockNote),
      });

      const result = await service.findById(noteId);

      expect(result).toEqual(mockNote);
      expect(MockNoteModel.findById).toHaveBeenCalledWith(noteId);
    });

    it('should throw NotFoundException if note not found', async () => {
      MockNoteModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      await expect(service.findById(noteId)).rejects.toThrow(
        new NotFoundException(`Note #${noteId} not found`),
      );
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
      MockNoteModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockNote),
      });
      mockNote.save.mockResolvedValue(updatedNote);

      const result = await service.update(noteId, updateNoteDto);

      expect(result).toEqual(updatedNote);
      expect(mockNote.title).toBe(updateNoteDto.title);
      expect(mockNote.content).toBe(updateNoteDto.content);
      expect(mockNote.tags).toEqual(updateNoteDto.tags);
      expect(mockNote.save).toHaveBeenCalled();
    });

    it('should throw NotFoundException if note not found', async () => {
      MockNoteModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      await expect(service.update(noteId, updateNoteDto)).rejects.toThrow(
        new NotFoundException(`Note #${noteId} not found`),
      );
    });

    it('should throw BadRequestException if title is missing', async () => {
      const updateDtoWithoutTitle = { content: 'Updated content' };
      MockNoteModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockNote),
      });

      await expect(
        service.update(noteId, updateDtoWithoutTitle),
      ).rejects.toThrow(new BadRequestException('Title is required'));
    });

    it('should throw BadRequestException if content is missing', async () => {
      const updateDtoWithoutContent = { title: 'Updated Note' };
      MockNoteModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockNote),
      });

      await expect(
        service.update(noteId, updateDtoWithoutContent),
      ).rejects.toThrow(new BadRequestException('Content is required'));
    });

    it('should handle partial updates', async () => {
      const partialUpdateDto = {
        title: 'Updated Title',
        content: 'Updated content',
      };
      const updatedNote = {
        ...mockNote,
        title: 'Updated Title',
        content: 'Updated content',
        tags: [],
      };
      MockNoteModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockNote),
      });
      mockNote.save.mockResolvedValue(updatedNote);

      const result = await service.update(noteId, partialUpdateDto);

      expect(result).toEqual(updatedNote);
      expect(mockNote.title).toBe(partialUpdateDto.title);
      expect(mockNote.content).toBe(partialUpdateDto.content);
    });
  });

  describe('remove', () => {
    const noteId = '507f1f77bcf86cd799439011';

    it('should remove note successfully', async () => {
      MockNoteModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockNote),
      });
      mockNote.deleteOne.mockResolvedValue({ deletedCount: 1 });

      const result = await service.remove(noteId);

      expect(result).toBeUndefined();
      expect(mockNote.deleteOne).toHaveBeenCalledWith({ _id: noteId });
    });

    it('should throw NotFoundException if note not found', async () => {
      MockNoteModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      await expect(service.remove(noteId)).rejects.toThrow(
        new NotFoundException(`User with id${noteId} not found`),
      );
    });
  });
});
