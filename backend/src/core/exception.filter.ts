import {
  ArgumentsHost,
  Catch,
  ConflictException,
  HttpException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import { Error as MongooseError } from 'mongoose';
import { deleteRequestUploads } from './uploads';

@Catch()
export class AppExceptionFilter extends BaseExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    if (host.getType() === 'http')
      deleteRequestUploads(host.switchToHttp().getRequest());
    super.catch(this.translate(exception), host);
  }

  private translate(exception: unknown) {
    if (exception instanceof HttpException) return exception;
    if (exception instanceof MongooseError.CastError)
      return new NotFoundException('Not found');
    if (exception instanceof MongooseError.ValidationError)
      return new BadRequestException(
        Object.values(exception.errors).map((error) => error.message),
      );
    if ((exception as { code?: number })?.code === 11000) {
      const fields = Object.keys(
        (exception as { keyValue?: object }).keyValue ?? {},
      );
      return new ConflictException(
        fields.length
          ? `An entry with this ${fields.join(', ')} already exists`
          : 'This entry already exists',
      );
    }
    return exception;
  }
}
