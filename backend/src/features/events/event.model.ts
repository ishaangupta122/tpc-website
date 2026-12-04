import { PartialType } from '@nestjs/mapped-types';
import { Transform } from 'class-transformer';
import { IsISO8601, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { toIsoDate } from '../../core/dates';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { Plain } from '../../core/request.dto';

export class CreateEventDto {
  @IsOptional()
  @IsString()
  category?: string;

  @Transform(({ value }) => toIsoDate(value) || value)
  @IsISO8601(
    { strict: true },
    { message: 'date must be a valid date in YYYY-MM-DD format' },
  )
  date: string;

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

export class UpdateEventDto extends PartialType(CreateEventDto) {}

@Schema({ collection: 'events', timestamps: true })
export class Event extends Document {
  @Prop({ default: 'College' })
  category: string;

  @Prop({ type: Date, required: true })
  date: Date;

  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  description: string;

  @Prop()
  image?: string;

  @Prop({ type: [Object], default: [] })
  blocks: Plain[];

  @Prop({ index: true })
  order?: number;
}

export const EventSchema = SchemaFactory.createForClass(Event);
