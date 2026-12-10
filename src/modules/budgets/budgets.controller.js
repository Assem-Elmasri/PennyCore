import { asyncHandler } from "../../utils/asyncHandler";
import * as service from "./budgets.service.js";
import { ok } from "../../utils/response.js";

export const list = asyncHandler(async (req, res) =>
  res.json(ok(await service.list(req.user.id))),
);

export const create = asyncHandler(async (req, res) =>
  res
    .status(201)
    .json(ok(await service.create(req.user.id, req.validated.body))),
);

export const update = asyncHandler(async (req, res) =>
  res.json(
    ok(
      await service.update(
        req.user.id,
        req.validated.params.id,
        req.validated.body,
      ),
    ),
  ),
);

export const remove = asyncHandler(async (req, res) => {
  await service.remove(req.user.id, req.validated.params.id);
  res.status(204).end();
});
