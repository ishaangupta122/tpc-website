import { PartialType } from '@nestjs/mapped-types';
import { Transform } from 'class-transformer';
import {
  IsArray,
  IsEmail,
  IsISO8601,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import { toIsoDate } from '../../core/dates';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export class CreateFacultyDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsEmail()
  email: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsString()
  @IsNotEmpty()
  department: string;

  @IsString()
  @IsNotEmpty()
  designation: string;

  @IsNotEmpty({ message: 'joinedDate is required' })
  @Transform(({ value }) => toIsoDate(value) || value)
  @IsISO8601(
    { strict: true },
    { message: 'joinedDate must be a valid date in YYYY-MM-DD format' },
  )
  joinedDate: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  education?: string[];

  @IsOptional()
  @IsString()
  publications?: string;

  @IsOptional()
  @IsString()
  conferences?: string;

  @IsOptional()
  @IsString()
  books?: string;
}

export class UpdateFacultyDto extends PartialType(CreateFacultyDto) {}

@Schema({ collection: 'faculties', timestamps: true })
export class Faculty extends Document {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  email: string;

  @Prop({ default: 'N/A' })
  phone: string;

  @Prop({ required: true })
  department: string;

  @Prop({ required: true })
  designation: string;

  @Prop({ type: Date, required: true })
  joinedDate: Date;

  @Prop({ type: [String], required: false })
  education: string[];

  @Prop({ required: false })
  image: string;

  @Prop({ type: [Object], default: [] })
  publications: Record<string, string>[];

  @Prop({ type: [Object], default: [] })
  conferences: Record<string, string>[];

  @Prop({ type: [Object], default: [] })
  books: Record<string, string>[];

  @Prop({ index: true })
  order?: number;
}

export const FacultySchema = SchemaFactory.createForClass(Faculty);
