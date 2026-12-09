import { asyncHandler } from '../../utils/asyncHandler.js';
import { ok, paginationMeta } from '../../utils/response.js';
import * as service from './transactions.service.js';
export const list = asyncHandler(async (req, res) => {
    const q = req.validated.query;
    const { items, total } = await service.list(req.user.id, q);
    res.json(ok(items, paginationMeta(q.page, q.limit, total)));
});
export const getOne = asyncHandler(async (req, res) =>
    res.json(ok(await service.getOne(req.user.id, req.validated.params.id))));
export const create = asyncHandler(async (req, res) =>
    res.status(201).json(ok(await service.create(req.user.id, req.validated.body))));
export const update = asyncHandler(async (req, res) =>
    res.json(ok(await service.update(req.user.id, req.validated.params.id, req.validated.body))));
export const remove = asyncHandler(async (req, res) => {
    await service.remove(req.user.id, req.validated.params.id);
    res.status(204).end();
});
