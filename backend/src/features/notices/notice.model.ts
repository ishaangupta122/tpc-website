import { PartialType } from '@nestjs/mapped-types';
import { Transform } from 'class-transformer';
import { IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export class CreateNoticeDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsOptional()
  @Transform(({ value }) => value === true || value === 'true')
  @IsBoolean()
  highlight?: boolean;
}

export class UpdateNoticeDto extends PartialType(CreateNoticeDto) {}

@Schema({ collection: 'notices', timestamps: true })
export class Notice extends Document {
  @Prop({ required: true, trim: true })
  title: string;

  @Prop({ required: true })
  file: string;

  @Prop()
  originalName?: string;

  @Prop({ index: true })
  order?: number;

  @Prop({ default: false })
  highlight: boolean;
}

export const NoticeSchema = SchemaFactory.createForClass(Notice);
