import {prisma} from '../../config/db.js'

export const list = (userId) => prisma.category.findMany({ where: { userId, deletedAt: null }, orderBy: { name: 'asc' } });

export const findOne = (userId, id) => prisma.category.findFirst({ where: { id, userId, deletedAt: null } });

export const create = (data) => prisma.category.create({ data });

export const update = (id, data) => prisma.category.update({ where: { id }, data });

export const softDelete = (id) => prisma.category.update({ where: { id }, data: { deletedAt: new Date() } });

export const countTransactions = (id) => prisma.transaction.count({ where: { categoryId: id, deletedAt: null } });
