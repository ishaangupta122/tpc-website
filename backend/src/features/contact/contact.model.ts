import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsOptional,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export const SOCIAL_PLATFORMS = [
  'facebook',
  'instagram',
  'linkedin',
  'twitter',
] as const;
export type SocialPlatform = (typeof SOCIAL_PLATFORMS)[number];

export class SocialsDto {
  @IsOptional() @IsString() @MaxLength(500) facebook?: string;
  @IsOptional() @IsString() @MaxLength(500) instagram?: string;
  @IsOptional() @IsString() @MaxLength(500) linkedin?: string;
  @IsOptional() @IsString() @MaxLength(500) twitter?: string;
}

export class SaveContactDto {
  @IsString()
  @MaxLength(200)
  name: string;

  @IsString()
  @MaxLength(1000)
  address: string;

  @IsArray()
  @ArrayMaxSize(6)
  @IsString({ each: true })
  phones: string[];

  @IsString()
  @MaxLength(200)
  email: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  hours?: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => SocialsDto)
  socials?: SocialsDto;
}

@Schema({ collection: 'contacts', timestamps: true })
export class Contact extends Document {
  @Prop({ trim: true })
  name: string;

  @Prop()
  address: string;

  @Prop({ type: [String], default: [] })
  phones: string[];

  @Prop({ trim: true })
  email: string;

  @Prop({ trim: true })
  hours: string;

  @Prop({ type: Object, default: {} })
  socials: Record<SocialPlatform, string>;
}

export const ContactSchema = SchemaFactory.createForClass(Contact);
