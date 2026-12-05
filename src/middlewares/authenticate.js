import {jwt} from 'jsonwebtoken'
import {env} from '../config/env.js'
import { ApiError } from '../utils/ApiError.js'

export function authenticate(req, res, next) {
    const header = req.headers.authorization || '';
    const [scheme, token] = header.split(' ');
    if (scheme !== 'Bearer' || !token) return next(ApiError.unauthorized('Missing Access token'));

    try {
        const payload = jwt.verify(token, env.JWT_ACCESS_SECRET);
        req.user = {id: payload.sub, role: payload.role};
        next();
    } catch {
        next(ApiError.unauthorized('Invalid or expired acess token'))
    }
}