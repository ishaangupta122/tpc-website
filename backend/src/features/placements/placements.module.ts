import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PlacementsController } from './placements.controller';
import { PlacementsService } from './placements.service';
import { Placement, PlacementSchema } from './placement.model';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Placement.name, schema: PlacementSchema },
    ]),
  ],
  controllers: [PlacementsController],
  providers: [PlacementsService],
})
export class PlacementsModule {}
