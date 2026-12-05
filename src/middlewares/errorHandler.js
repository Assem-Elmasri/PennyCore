import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

export function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
    let e = err;
    if (err?.code === 'P2002') e = ApiError.conflict('Resource already exists');
    else if (err?.code === 'P2025') e = ApiError.notFound();
    else if (err?.type === 'entity.parse.failed') e = ApiError.badRequest('Invalid JSON body');
    const status = e.status || 500;
    const isProd = env.NODE_ENV === 'production';
    if (status >= 500) req.log?.error({ err }, 'Unhandled error');
    res.status(status).json({
        success: false,
        error: {
        code: e.code || 'INTERNAL_ERROR',
        message: status >= 500 && isProd ? 'Internal server error' : e.message,
        details: e.details,
        ...(!isProd && status >= 500 && { stack: e.stack }),
        },
        requestId: req.id,
    });
}



