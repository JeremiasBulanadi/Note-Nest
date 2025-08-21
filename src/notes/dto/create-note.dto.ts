import { IsArray, IsNotEmpty, IsOptional, IsString } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';

export class CreateNoteDto {
  @ApiProperty({
    description: 'The title of the note',
    example: 'My First Note',
    minLength: 1,
  })
  @IsNotEmpty()
  @IsString()
  @Transform(
    ({ value }) => {
      if (value === null || value === undefined) {
        return '';
      }
      return String(value).trim();
    },
    { toClassOnly: true },
  )
  title: string;

  @ApiProperty({
    description: 'The content of the note',
    example:
      'This is the content of my first note. It can contain multiple lines and paragraphs.',
    minLength: 1,
  })
  @IsNotEmpty()
  @IsString()
  @Transform(
    ({ value }) => {
      if (value === null || value === undefined) {
        return '';
      }
      return String(value).trim();
    },
    { toClassOnly: true },
  )
  content: string;

  @ApiProperty({
    description: 'Array of tags for categorizing the note',
    example: ['work', 'important', 'todo'],
    type: [String],
    required: false,
  })
  @IsArray()
  @IsOptional()
  tags?: string[];
}

export class NoteResponseDto {
  @ApiProperty({
    description: 'The unique identifier of the note',
    example: '507f1f77bcf86cd799439011',
  })
  _id: string;

  @ApiProperty({
    description: 'The title of the note',
    example: 'My First Note',
  })
  title: string;

  @ApiProperty({
    description: 'The content of the note',
    example: 'This is the content of my first note.',
  })
  content: string;

  @ApiProperty({
    description: 'The owner of the note',
    example: '507f1f77bcf86cd799439012',
  })
  owner: string;

  @ApiProperty({
    description: 'Array of tags for categorizing the note',
    example: ['work', 'important', 'todo'],
    type: [String],
  })
  tags: string[];
}

export class PaginatedNotesResponseDto {
  @ApiProperty({
    description: 'Array of notes',
    type: [NoteResponseDto],
  })
  notes: NoteResponseDto[];

  @ApiProperty({
    description: 'Total number of notes',
    example: 25,
  })
  total: number;

  @ApiProperty({
    description: 'Current page number',
    example: 1,
  })
  page: number;

  @ApiProperty({
    description: 'Number of notes per page',
    example: 10,
  })
  limit: number;

  @ApiProperty({
    description: 'Total number of pages',
    example: 3,
  })
  totalPages: number;
}
