import { asyncHandler } from '../../utils/asyncHandler.js';
import { ok } from '../../utils/response.js';
import * as service from './users.service.js';

export const getMe = asyncHandler(async (req, res) => res.json(ok(await service.getMe(req.user.id))));
export const updateMe = asyncHandler(async (req, res) => res.json(ok(await service.updateMe(req.user.id, req.validated.body))));
