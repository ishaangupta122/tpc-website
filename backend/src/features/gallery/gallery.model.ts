import { PartialType } from '@nestjs/mapped-types';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export class CreateGalleryDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  description: string;
}

export class UpdateGalleryDto extends PartialType(CreateGalleryDto) {}

@Schema({ collection: 'galleries', timestamps: true })
export class Gallery extends Document {
  @Prop({ required: true })
  description: string;

  @Prop({ required: true })
  imageUrl: string;

  @Prop({ index: true })
  order?: number;
}

export const GallerySchema = SchemaFactory.createForClass(Gallery);
