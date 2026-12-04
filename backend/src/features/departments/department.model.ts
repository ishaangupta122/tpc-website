import { ArrayMaxSize, IsArray, IsObject } from 'class-validator';
import { Plain } from '../../core/request.dto';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export class SaveDepartmentDto {
  @IsArray()
  @ArrayMaxSize(30)
  @IsObject({ each: true })
  pages: Plain[];
}

export const DEPARTMENT_KEYS = [
  'cse',
  'mechanical',
  'civil',
  'electrical',
  'architectural',
  'appliedScience',
] as const;
export type DepartmentKey = (typeof DEPARTMENT_KEYS)[number];

export type DepartmentResource = {
  title: string;
  slug: string;
  type: 'page' | 'pdf' | 'link';
  html: string;
  file: string;
  url: string;
};

@Schema({ collection: 'departments', timestamps: true })
export class Department extends Document {
  @Prop({ required: true, unique: true, enum: DEPARTMENT_KEYS })
  key: string;

  @Prop({ type: [Object], default: [] })
  pages: DepartmentResource[];
}

export const DepartmentSchema = SchemaFactory.createForClass(Department);
