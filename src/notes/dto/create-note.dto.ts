import { Transform } from 'class-transformer';
import { IsArray, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateNoteDto {
  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value.toString().trim(), { toClassOnly: true })
  title: string;

  @IsNotEmpty()
  @IsString()
  @Transform(({ value }) => value.toString().trim(), { toClassOnly: true })
  content: string;

  @IsArray()
  @IsOptional()
  tags?: string[];
}
