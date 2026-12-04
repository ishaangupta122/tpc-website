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
import { NoticesService } from './notices.service';
import { CreateNoticeDto, UpdateNoticeDto } from './notice.model';
import { PageQueryDto, ReorderDto } from '../../core/request.dto';
import { pdfUploadOptions, requiredUploadPath } from '../../core/uploads';
import { NOTICES_FOLDER } from '../../core/uploads';

const upload = FileInterceptor('file', pdfUploadOptions(NOTICES_FOLDER));

@Controller('notices')
export class NoticesController {
  constructor(private readonly service: NoticesService) {}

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
    @Body() dto: CreateNoticeDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.service.create({
      title: dto.title,
      highlight: dto.highlight,
      file: requiredUploadPath(NOTICES_FOLDER, file, 'PDF file'),
      originalName: file.originalname,
    });
  }

  @Put(':id')
  @UseInterceptors(upload)
  update(
    @Param('id') id: string,
    @Body() dto: UpdateNoticeDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.service.update(id, {
      title: dto.title,
      highlight: dto.highlight,
      ...(file && {
        file: requiredUploadPath(NOTICES_FOLDER, file),
        originalName: file.originalname,
      }),
    });
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
