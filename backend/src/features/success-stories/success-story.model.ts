import { PartialType } from '@nestjs/mapped-types';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { Plain } from '../../core/request.dto';

export class CreateSuccessStoryDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsOptional()
  @IsString()
  blocks?: string;
}

export class UpdateSuccessStoryDto extends PartialType(CreateSuccessStoryDto) {}

@Schema({ collection: 'successstories', timestamps: true })
export class SuccessStory extends Document {
  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  description: string;

  @Prop({ required: true })
  image: string;

  @Prop({ type: [Object], default: [] })
  blocks: Plain[];

  @Prop({ index: true })
  order?: number;
}

export const SuccessStorySchema = SchemaFactory.createForClass(SuccessStory);
