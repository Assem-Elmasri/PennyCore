export class ApiError extends Error {
    constructor(status, code, message, details) {
        super(message);
        this.status = status;
        this.code = code;
        this.details = details
    }
    static badReqest(msg = "Bad request", details) { return new ApiError(400, 'BAD_REQUEST', msg, details); }
    static unauthorized(msg = "Unauthorized") { return new ApiError(401, 'UNAUTHORIZED', msg); }
    static forbidden(msg = "Forbidden") { return new ApiError(403, 'FORBIDDEN', msg); }
    static notFound(msg = "Resource not found") { return new ApiError(404, 'NOT_FOUND', msg); }
    static conflict(msg = "Conflict") { return new ApiError(409, 'CONFLICT', msg); }
    static validation(details) { return new ApiError(422, 'VALIDATION_ERROR', 'Validation failed', details); }

}