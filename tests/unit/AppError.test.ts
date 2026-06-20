import { AppError } from '../../src/utils/AppError';

describe('AppError', () => {
  it('creates an operational error with correct properties', () => {
    const err = new AppError('something went wrong', 422, 'UNPROCESSABLE', { field: 'email' });
    expect(err).toBeInstanceOf(Error);
    expect(err).toBeInstanceOf(AppError);
    expect(err.message).toBe('something went wrong');
    expect(err.statusCode).toBe(422);
    expect(err.code).toBe('UNPROCESSABLE');
    expect(err.isOperational).toBe(true);
    expect(err.details).toEqual({ field: 'email' });
    expect(err.stack).toBeDefined();
  });

  it('notFound() produces a 404 NOT_FOUND error', () => {
    const err = AppError.notFound('Todo');
    expect(err.statusCode).toBe(404);
    expect(err.code).toBe('NOT_FOUND');
    expect(err.message).toBe('Todo not found');
    expect(err.isOperational).toBe(true);
  });

  it('badRequest() produces a 400 BAD_REQUEST error with details', () => {
    const details = [{ field: 'title', message: 'required' }];
    const err = AppError.badRequest('validation failed', details);
    expect(err.statusCode).toBe(400);
    expect(err.code).toBe('BAD_REQUEST');
    expect(err.message).toBe('validation failed');
    expect(err.details).toEqual(details);
  });

  it('badRequest() works without details', () => {
    const err = AppError.badRequest('bad input');
    expect(err.statusCode).toBe(400);
    expect(err.details).toBeUndefined();
  });

  it('internal() produces a 500 error with default message', () => {
    const err = AppError.internal();
    expect(err.statusCode).toBe(500);
    expect(err.code).toBe('INTERNAL_SERVER_ERROR');
    expect(err.message).toBe('Internal server error');
  });

  it('internal() accepts a custom message', () => {
    const err = AppError.internal('DB connection lost');
    expect(err.message).toBe('DB connection lost');
  });
});
