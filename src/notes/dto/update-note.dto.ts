import { ApiProperty } from '@nestjs/swagger';
import { CreateNoteDto } from './create-note.dto';
import { PartialType } from '@nestjs/mapped-types';

export class UpdateNoteDto extends PartialType(CreateNoteDto) {
  @ApiProperty({
    description: 'The title of the note',
    example: 'Updated Note Title',
    minLength: 1,
    required: false,
  })
  title?: string;

  @ApiProperty({
    description: 'The content of the note',
    example: 'This is the updated content of my note.',
    minLength: 1,
    required: false,
  })
  content?: string;

  @ApiProperty({
    description: 'Array of tags for categorizing the note',
    example: ['work', 'important', 'updated'],
    type: [String],
    required: false,
  })
  tags?: string[];
}
