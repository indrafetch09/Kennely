export class ApiError extends Error {
  public statusCode: number;
  public details?: unknown;

  constructor(statusCode: number, message: string, details?: unknown) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
    Object.setPrototypeOf(this, new.target.prototype);
  }

  static badRequest(msg: string, details?: unknown) {
    return new ApiError(400, msg, details);
  }

  static notFound(msg: string = 'Resource not found') {
    return new ApiError(404, msg);
  }

  static internal(msg: string = 'Internal server error') {
    return new ApiError(500, msg);
  }
}
