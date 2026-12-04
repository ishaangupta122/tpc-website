import { PartialType } from '@nestjs/mapped-types';
import { IsInt, IsNotEmpty, IsString, Max, Min } from 'class-validator';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export class CreateAicteCourseDto {
  @IsString()
  @IsNotEmpty()
  department: string;

  @IsInt()
  @Min(0)
  @Max(100000)
  approvedIntake: number;
}

export class UpdateAicteCourseDto extends PartialType(CreateAicteCourseDto) {}

@Schema({ collection: 'aictecourses', timestamps: true })
export class AicteCourse extends Document {
  @Prop({ required: true, trim: true })
  department: string;

  @Prop({ required: true, min: 0 })
  approvedIntake: number;

  @Prop({ index: true })
  order?: number;
}

export const AicteCourseSchema = SchemaFactory.createForClass(AicteCourse);
