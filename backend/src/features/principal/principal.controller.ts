import {
  Body,
  Controller,
  Get,
  Put,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { PrincipalService } from './principal.service';
import { imageUploadOptions, uploadedPath } from '../../core/uploads';
import { SavePrincipalDto } from './principal.model';
import { IMAGE_FOLDERS } from '../../core/uploads';

@Controller('principal')
export class PrincipalController {
  constructor(private readonly service: PrincipalService) {}

  @Get()
  get() {
    return this.service.get();
  }

  @Put()
  @UseInterceptors(
    FileInterceptor('image', imageUploadOptions(IMAGE_FOLDERS.principal)),
  )
  save(
    @Body() body: SavePrincipalDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.service.save(body, uploadedPath(IMAGE_FOLDERS.principal, file));
  }
}
