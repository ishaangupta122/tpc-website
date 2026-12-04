import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SuccessStoryService } from './success-stories.service';
import { SuccessStoryController } from './success-stories.controller';
import { SuccessStory, SuccessStorySchema } from './success-story.model';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: SuccessStory.name, schema: SuccessStorySchema },
    ]),
  ],
  controllers: [SuccessStoryController],
  providers: [SuccessStoryService],
})
export class SuccessStoryModule {}
