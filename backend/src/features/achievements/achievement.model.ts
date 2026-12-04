import { PartialType } from '@nestjs/mapped-types';
import { Transform } from 'class-transformer';
import { IsISO8601, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { toIsoDate } from '../../core/dates';
import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { Plain } from '../../core/request.dto';

export class CreateAchievementDto {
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

export class UpdateAchievementDto extends PartialType(CreateAchievementDto) {}

@Schema({ collection: 'updates', timestamps: true })
export class Achievement extends Document {
  @Prop({ type: Date, required: true })
  date: Date;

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

export const AchievementsSchema = SchemaFactory.createForClass(Achievement);
