import {
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  imageUploadOptions,
  pdfUploadOptions,
  requiredUploadPath,
  toAbsoluteUrl,
} from '../../core/uploads';
import { DEPARTMENT_DOCS_FOLDER, IMAGE_FOLDERS } from '../../core/uploads';

@Controller()
export class MediaController {
  @Post('media/image')
  @UseInterceptors(
    FileInterceptor('image', imageUploadOptions(IMAGE_FOLDERS.blocks)),
  )
  uploadImage(@UploadedFile() file?: Express.Multer.File) {
    return {
      url: toAbsoluteUrl(requiredUploadPath(IMAGE_FOLDERS.blocks, file)),
    };
  }

  @Post('media/pdf')
  @UseInterceptors(
    FileInterceptor('file', pdfUploadOptions(DEPARTMENT_DOCS_FOLDER)),
  )
  uploadPdf(@UploadedFile() file?: Express.Multer.File) {
    return {
      url: toAbsoluteUrl(
        requiredUploadPath(DEPARTMENT_DOCS_FOLDER, file, 'PDF file'),
      ),
      name: file.originalname,
    };
  }
}
