import { prisma } from '../../config/db.js';

// User
export const findUserByEmail = (email) => prisma.user.findUnique({ where: {email} })
export const findUserById =  (id) => prisma.user.findUnique({ where: { id } });
export const createUser =  (data) => prisma.user.create({ data });


// refresh token
export const createRefreshToken = (data) => prisma.refreshToken.create({ data });
export const findRefreshToken = (tokenHash) => prisma.refreshToken.findUnique({ where: { tokenHash } });
export const revokeRefreshToken = (id) => prisma.refreshToken.update({ 
    where: { id },
     data: { revokedAt: new Date() }
     });
export const revokeAllforUser = (userId) => prisma.refreshToken.updateMany({
    where: { userId, revokedAt: null },
    data: { revokedAt: new Date() }
});
export const revokeByHash = (tokenHash) => prisma.refreshToken.update({
    where: { tokenHash, revokedAt: null },
    data: { revokedAt: new Date() }
});

