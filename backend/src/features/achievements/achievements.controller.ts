import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AchievementsService } from './achievements.service';
import { CreateAchievementDto } from './achievement.model';
import { UpdateAchievementDto } from './achievement.model';
import { PageQueryDto, ReorderDto } from '../../core/request.dto';
import {
  imageUploadOptions,
  requiredUploadPath,
  uploadedPath,
} from '../../core/uploads';
import { IMAGE_FOLDERS } from '../../core/uploads';

const FOLDER = IMAGE_FOLDERS.achievements;
const upload = FileInterceptor('image', imageUploadOptions(FOLDER));

@Controller('achievements')
export class AchievementsController {
  constructor(private readonly service: AchievementsService) {}

  @Get()
  findAll(@Query() query: PageQueryDto) {
    return this.service.list(query);
  }

  @Put('reorder')
  reorder(@Body() { ids }: ReorderDto) {
    return this.service.reorder(ids);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Post()
  @UseInterceptors(upload)
  create(
    @Body() dto: CreateAchievementDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.service.createAchievement(
      dto,
      requiredUploadPath(FOLDER, file),
    );
  }

  @Put(':id')
  @UseInterceptors(upload)
  update(
    @Param('id') id: string,
    @Body() dto: UpdateAchievementDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.service.updateAchievement(id, dto, uploadedPath(FOLDER, file));
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
