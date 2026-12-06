import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { validate } from '../../middlewares/validate.js';
import * as schema from './auth.schema.js';
import * as c from './auth.controller.js';


const router = Router()
// stricter rate limiter to avoid brute force logins
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: true, legacyHeaders: false,
});

router.post('/register', authLimiter, validate(schema.registerSchema), c.register);
router.post('/login', authLimiter, validate(schema.loginSchema), c.login);
router.post('/refresh', c.refresh);
router.post('/logout', c.logout);
export default router;

