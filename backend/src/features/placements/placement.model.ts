import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsInt,
  IsNotEmpty,
  IsString,
  Matches,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export class PlacementRowDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  readonly department: string;

  @IsInt()
  @Min(0)
  readonly approvedIntake: number;

  @IsString()
  @Matches(/^\d+(\.\d+)?$/, {
    message: 'avgPackage must be a number in LPA, like 4.5',
  })
  readonly avgPackage: string;
}

export class CreatePlacementDto {
  @Matches(/^\d{4}$/, { message: 'year must be 4 digits, like 2025' })
  readonly year: string;

  @IsArray()
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => PlacementRowDto)
  readonly departments: PlacementRowDto[];
}

@Schema()
export class PlacementRow {
  @Prop({ required: true, index: true })
  department: string;

  @Prop({ required: true })
  approvedIntake: number;

  @Prop({ required: true })
  avgPackage: string;
}

@Schema({ collection: 'placements', timestamps: true })
export class Placement {
  @Prop({ required: true, unique: true })
  year: string;

  @Prop({ type: [SchemaFactory.createForClass(PlacementRow)], required: true })
  departments: PlacementRow[];
}

export type PlacementDocument = HydratedDocument<Placement>;
export const PlacementSchema = SchemaFactory.createForClass(Placement);
