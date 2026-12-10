import { prisma } from "../../config/db.js";
const include = { category: { select: { id: true, name: true, color: true } } };
export const list = (userId) =>
  prisma.budget.findMany({ where: { userId, deletedAt: null }, include });
export const findOne = (userId, id) =>
  prisma.budget.findFirst({ where: { id, userId, deletedAt: null }, include });
export const create = (data) => prisma.budget.create({ data, include });
export const update = (id, data) =>
  prisma.budget.update({ where: { id }, data, include });
export const softDelete = (id) =>
  prisma.budget.update({ where: { id }, data: { deletedAt: new Date() } });
// total spent per category in a date range, one query for all budgets
export const spentByCategory = (userId, start, end) =>
  prisma.transaction.groupBy({
    by: ["categoryId"],
    where: {
      userId,
      type: "EXPENSE",
      deletedAt: null,
      date: { gte: start, lt: end },
    },
    _sum: { amount: true },
  });
