import { PartialType } from '@nestjs/mapped-types';
import { IsNotEmpty, IsString } from 'class-validator';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document as MongoDocument } from 'mongoose';
import { DOCUMENT_SECTIONS } from '../../core/uploads';

export class CreateDocumentDto {
  @IsString()
  @IsNotEmpty()
  title: string;
}

export class UpdateDocumentDto extends PartialType(CreateDocumentDto) {}

@Schema({ collection: 'sectiondocuments', timestamps: true })
export class SectionDocument extends MongoDocument {
  @Prop({ required: true, enum: DOCUMENT_SECTIONS, index: true })
  section: string;

  @Prop({ required: true, trim: true })
  title: string;

  @Prop({ required: true })
  file: string;

  @Prop()
  originalName?: string;

  @Prop()
  order?: number;
}

export const SectionDocumentSchema =
  SchemaFactory.createForClass(SectionDocument);

SectionDocumentSchema.index({ section: 1, order: 1 });
