import { ArgumentsHost } from '@nestjs/common';
import { Error as MongooseError } from 'mongoose';
import { AppExceptionFilter } from './exception.filter';

const respond = (exception: unknown) => {
  const reply = jest.fn();
  const filter = new AppExceptionFilter({
    reply,
    isHeadersSent: () => false,
    getRequestUrl: () => '/',
    end: jest.fn(),
  } as never);
  const host = {
    getType: () => 'http',
    switchToHttp: () => ({ getRequest: () => ({}), getResponse: () => ({}) }),
    getArgByIndex: () => ({}),
  } as unknown as ArgumentsHost;
  filter.catch(exception, host);
  const [, body, status] = reply.mock.calls[0];
  return [status, body];
};

describe('AppExceptionFilter', () => {
  it('answers 409 for a duplicate unique value', () => {
    const [status, body] = respond({
      code: 11000,
      keyValue: { year: '2025' },
    });
    expect(status).toBe(409);
    expect(body.message).toBe('An entry with this year already exists');
  });

  it('answers 404 for a malformed id', () => {
    const [status] = respond(
      new MongooseError.CastError('ObjectId', 'abc', '_id'),
    );
    expect(status).toBe(404);
  });
});
