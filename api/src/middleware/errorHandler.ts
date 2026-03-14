import { Request, Response, NextFunction } from 'express';
import { ApiResponse } from '../types';

export class AppError extends Error {
  statusCode: number;
  isOperational: boolean;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

export const errorHandler = (
  err: AppError | Error,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  let statusCode = 500;
  let message = 'Internal Server Error';
  let error = 'Something went wrong';

  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
    error = err.message;
  } else if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation Error';
    error = err.message;
  } else if (err.name === 'UnauthorizedError') {
    statusCode = 401;
    message = 'Unauthorized';
    error = 'Invalid token or credentials';
  } else if (err.name === 'ForbiddenError') {
    statusCode = 403;
    message = 'Forbidden';
    error = 'You do not have permission to perform this action';
  } else if (err.name === 'NotFoundError') {
    statusCode = 404;
    message = 'Not Found';
    error = 'Resource not found';
  } else if (err.name === 'ConflictError') {
    statusCode = 409;
    message = 'Conflict';
    error = 'Resource already exists';
  } else if (err.name === 'TooManyRequestsError') {
    statusCode = 429;
    message = 'Too Many Requests';
    error = 'Rate limit exceeded';
  }

  const response: ApiResponse = {
    success: false,
    message,
    error,
  };

  // Log error for debugging
  console.error(`[ERROR] ${new Date().toISOString()} - ${err.message}`);
  console.error(err.stack);

  // Send error response
  res.status(statusCode).json(response);
};

export const asyncHandler = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

export const createError = (message: string, statusCode: number): AppError => {
  return new AppError(message, statusCode);
};

export const validationError = (message: string): AppError => {
  return new AppError(message, 400);
};

export const unauthorizedError = (message: string = 'Unauthorized'): AppError => {
  return new AppError(message, 401);
};

export const forbiddenError = (message: string = 'Forbidden'): AppError => {
  return new AppError(message, 403);
};

export const notFoundError = (message: string = 'Resource not found'): AppError => {
  return new AppError(message, 404);
};

export const conflictError = (message: string = 'Resource already exists'): AppError => {
  return new AppError(message, 409);
};

export const tooManyRequestsError = (message: string = 'Too many requests'): AppError => {
  return new AppError(message, 429);
};

export const internalServerError = (message: string = 'Internal server error'): AppError => {
  return new AppError(message, 500);
};