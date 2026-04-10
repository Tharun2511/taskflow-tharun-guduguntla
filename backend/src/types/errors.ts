export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
    public readonly fields?: Record<string, string>
  ) {
    super(message);
    this.name = this.constructor.name;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class ValidationError extends AppError {
  constructor(fields: Record<string, string>) {
    super(400, 'validation failed', fields);
  }
}

export class UnauthorizedError extends AppError {
  constructor() {
    super(401, 'unauthorized');
  }
}

export class ForbiddenError extends AppError {
  constructor() {
    super(403, 'forbidden');
  }
}

export class NotFoundError extends AppError {
  constructor() {
    super(404, 'not found');
  }
}

export class ConflictError extends AppError {
  constructor(fields: Record<string, string>) {
    super(409, 'conflict', fields);
  }
}
