import { ApiError } from '../utils/ApiError.js'

// req.query is read only on express5 so validated data is on req.validated
export const validate = (schema) => (req, res, next) => {
    const result = schema.safeParse({ body: req.body, query: req.query, params: req.params })
    if (!result.success) {
        const details = result.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message }));
        return next(ApiError.validation(details));
    };
    req.validated = result.data;
    next();
}