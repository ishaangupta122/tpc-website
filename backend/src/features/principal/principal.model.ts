import { IsOptional, IsString, MaxLength } from 'class-validator';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export class SavePrincipalDto {
  @IsOptional()
  @IsString()
  @MaxLength(200)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20000)
  message?: string;
}

@Schema({ collection: 'principals', timestamps: true })
export class Principal extends Document {
  @Prop({ trim: true })
  name: string;

  @Prop()
  image: string;

  @Prop()
  message: string;
}

export const PrincipalSchema = SchemaFactory.createForClass(Principal);
