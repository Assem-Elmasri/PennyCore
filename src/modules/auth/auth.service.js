import argon2 from "argon2";
import jwt from "jsonwebtoken";
import crypto from "node:crypto";
import { env } from "../../config/env.js"
import { ApiError } from "../../utils/ApiError.js"
import * as repo from './auth.repository.js'


const sha256 = (s) => crypto.createHash('sha256').update(s).digest('hex');
const publicUser = ({passwordHash, ...rest}) => rest;

async function issueTokens(user) {
    const refreshToken = crypto.randomBytes(48).toString('hex')
    await repo.createRefreshToken({
        userId: user.id,
        tokenHash: sha256(refreshToken),
        expiresAt: new Date(Date.now() + env.REFRESH_TTL_DAYS * 86_400_000),
    });
    const accessToken = jwt.sign({ role: user.role }, env.JWT_ACCESS_SECRET, {
        subject: user.id,
        expiresIn: env.ACCESS_TTL,
    }) 
    return {accessToken, refreshToken}
};

export async function register({ email, name, password }) {
    if (await repo.findUserByEmail(email)) throw ApiError.conflict("Email already registerd")
    const passwordHash = await argon2.hash(password)
    const user = await repo.createUser({ email, name, passwordHash })
    return {
        user: publicUser(user),
        ...(await issueTokens(user))
    };
}

export async function login({email, password}) {
    const user = await repo.findUserByEmail(email)
    if (!user || !(await argon2.verify(user.passwordHash, password))) throw ApiError.unauthorized("Email or password might be invalid")
    return {
        user: publicUser(user),
        ...(await issueTokens(user))
    };
}

export async function refresh(token) {
    if (!token) throw ApiError.unauthorized("Missing refresh token")
    
    const stored = await repo.findRefreshToken(sha256(token))
    if (!stored) throw ApiError.unauthorized("Invalid refresh token")

    if (stored.revokedAt) {
        await repo.revokeAllforUser(stored.userId);
        throw ApiError.unauthorized("Refresh token reused detected");
    }

    if (stored.expiresAt < new Date()) throw ApiError.unauthorized("Refresh token has expired");
    
    await repo.revokeAllforUser(stored.userId);
    const user = await repo.findUserById(stored.userId);

    return issueTokens(user);
}

export async function logout(token) {
    if (token) await repo.revokeByHash(sha256(token))
}
