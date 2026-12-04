import { PartialType } from '@nestjs/mapped-types';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export class CreateCommitteeDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  readonly info: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  readonly name: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  readonly designation: string;
}

export class UpdateCommitteeDto extends PartialType(CreateCommitteeDto) {}

@Schema({ collection: 'committees', timestamps: true })
export class Committee extends Document {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  designation: string;

  @Prop({ required: true })
  info: string;

  @Prop({ index: true })
  order?: number;
}

export const CommitteeSchema = SchemaFactory.createForClass(Committee);
