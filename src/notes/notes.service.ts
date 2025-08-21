import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Note, NoteDocument } from './schemas/note.schema';
import { UpdateNoteDto } from './dto/update-note.dto';
import { CreateNoteDto } from './dto/create-note.dto';

@Injectable()
export class NotesService {
  constructor(@InjectModel(Note.name) private noteModel: Model<NoteDocument>) {}

  create = async (
    userId: string,
    createNoteDto: CreateNoteDto,
  ): Promise<Note> => {
    const note = new this.noteModel({
      ...createNoteDto,
      owner: userId,
    });
    return await note.save();
  };

  findAll = async (
    page = 1,
    limit = 10,
    tags: string[] = [],
  ): Promise<{ data: Note[]; total: number; page: number; limit: number }> => {
    const skip = (page - 1) * limit;

    const filter: any = {};
    if (tags.length > 0) {
      filter.tags = { $all: tags };
    }

    const [data, total] = await Promise.all([
      this.noteModel.find(filter).skip(skip).limit(limit).exec(),
      this.noteModel.countDocuments(filter).exec(),
    ]);

    return {
      data,
      total,
      page,
      limit,
    };
  };

  findById = async (id: string): Promise<Note> => {
    const note = await this.noteModel.findById(id).exec();
    if (!note) {
      throw new NotFoundException(`Note #${id} not found`);
    }
    return note;
  };

  update = async (id: string, updateNoteDto: UpdateNoteDto): Promise<Note> => {
    const note = await this.noteModel.findById(id).exec();

    if (!note) {
      throw new NotFoundException(`Note #${id} not found`);
    }

    if (!updateNoteDto.title) {
      throw new BadRequestException('Title is required');
    }

    if (!updateNoteDto.content) {
      throw new BadRequestException('Content is required');
    }

    note.title = updateNoteDto.title ?? '';
    note.content = updateNoteDto.content ?? '';
    note.tags = updateNoteDto.tags ?? [];

    await note.save();

    return note;
  };

  remove = async (id: string): Promise<undefined> => {
    const user = await this.noteModel.findById(id).exec();
    if (!user) {
      throw new NotFoundException(`User with id${id} not found`);
    }
    await user.deleteOne({ _id: id });

    return;
  };
}
