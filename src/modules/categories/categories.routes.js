import { Router } from 'express';
import { authenticate } from '../../middlewares/authenticate.js';
import { validate } from '../../middlewares/validate.js';
import * as s from './categories.schema.js';
import * as c from './categories.controller.js';

const router = Router();

router.use(authenticate);
router.get('/', c.list);
router.post('/', validate(s.createSchema), c.create);
router.patch('/:id', validate(s.updateSchema), c.update);
router.delete('/:id', validate(s.idSchema), c.remove);

export default router;
