import { Router } from 'express';
import { authenticate } from '../../middlewares/authenticate.js';
import { validate } from '../../middlewares/validate.js';
import { updateMeSchema } from './users.schema.js';
import * as c from './users.controller.js';

const router = Router();
router.use(authenticate);
router.get('/me', c.getMe);
router.patch('/me', validate(updateMeSchema), c.updateMe);
export default router;
