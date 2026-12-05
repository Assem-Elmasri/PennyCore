import { ApiError } from '../utils/ApiError.js';
export const authorize = (...roles) => (req, res, next) => roles.includes(req.user?.role) ? next() : next(ApiError.forbidden('Insufficient permissions'));
