import { Router } from "express";
import { validate } from "../../middlewares/validate";
import { authenticate } from "../../middlewares/authenticate";
import * as s from "./budgets.service";
import * as c from "./budgets.controller";

const router = Router();

router.use(authenticate);
router.get("/", validate(s.listSchema), c.list);
router.post("/", validate(s.createSchema), c.create);
router.patch("/:id", validate(s.updateSchema), c.update);
router.delete("/:id", validate(s.idSchema), c.remove);

export default router;
