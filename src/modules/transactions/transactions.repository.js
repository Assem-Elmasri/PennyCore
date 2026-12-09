import { prisma } from "../../config/db.js";

const include = { category: { select: { id: true, name: true, color: true } } };

export async function list(userId, q) {
    const where = {
        userId,
        deletedAt: null,
        ...(q.type && { type: q.type }),
        ...(q.categoryId && { categoryId: q.categoryId }),
        ...((q.from || q.to) && { date: { gte: q.from, lte: q.to } }),
    };

    const field = q.sort.replace("-", "");
    const direction = q.sort.startsWith("-") ? "desc" : "asc";
    const [items, total] = await prisma.$transaction([
        prisma.transaction.findMany({
            where,
            include,
            orderBy: { [field]: direction },
            skip: (q.page - 1) * q.limit,
            take: q.limit,
        }),
        prisma.transaction.count({ where }),
    ]);
    return { items, total };
}

export const findOne = (userId, id) =>
    prisma.transaction.findFirst({
        where: { id, userId, deletedAt: null },
        include,
    });
export const create = (data) => prisma.transaction.create({ data, include });
export const update = (id, data) =>
    prisma.transaction.update({ where: { id }, data, include });
export const softDelete = (id) =>
    prisma.transaction.update({ where: { id }, data: { deletedAt: new Date() } });
