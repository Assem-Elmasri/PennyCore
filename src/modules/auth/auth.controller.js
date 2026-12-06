import { env } from '../../config/env.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { ok } from '../../utils/response.js';
import * as service from './auth.service.js';


const COOKIE = 'refreshToken';

const cookieOpts = {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/api/v1/auth',
    maxAge: env.REFRESH_TTL_DAYS * 86_400_000,
};

export const register = asyncHandler(async (req, res) => {
    const { user, accessToken, refreshToken } = await service.register(req.validated.body);
    res.cookie(COOKIE, refreshToken, cookieOpts);
    res.status(201).json(ok({ user, accessToken }));
});

export const login = asyncHandler(async (req, res) => {
    const { user, accessToken, refreshToken } = await service.login(req.validated.body);
    res.cookie(COOKIE, refreshToken, cookieOpts);
    res.json(ok({ user, accessToken }));
});

export const refresh = asyncHandler(async (req, res) => {
    const { accessToken, refreshToken } = await service.refresh(req.cookies[COOKIE]);
    res.cookie(COOKIE, refreshToken, cookieOpts);
    res.json(ok({ accessToken }));
});

export const logout = asyncHandler(async (req, res) => {
    await service.logout(req.cookies[COOKIE]);
    res.clearCookie(COOKIE, { path: cookieOpts.path });
    res.status(204).end();
});

