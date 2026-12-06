import { prisma } from '../../config/db.js';

const select = { id: true, email: true, name: true, role: true, createdAt: true };

export const findById = (id) => prisma.user.findUnique({ where: { id }, select });
export const update = (id, data) => prisma.user.update({ where: { id }, data, select });
