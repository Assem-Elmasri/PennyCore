import { prisma } from "../../config/db.js";
import { currentMonth, monthRange } from "../../utils/date.js";
const num = (v) => Number(v ?? 0);
export async function summary(userId, month = currentMonth()) {
  const { start, end } = monthRange(month);
  const rows = await prisma.transaction.groupBy({
    by: ["type"],
    where: { userId, deletedAt: null, date: { gte: start, lt: end } },
    _sum: { amount: true },
    _count: true,
  });
  const income = num(rows.find((r) => r.type === "INCOME")?._sum.amount);
  const expense = num(rows.find((r) => r.type === "EXPENSE")?._sum.amount);
  return {
    month,
    income,
    expense,
    balance: +(income - expense).toFixed(2),
    transactionCount: rows.reduce((n, r) => n + r._count, 0),
  };
}
export async function byCategory(userId, month = currentMonth()) {
  const { start, end } = monthRange(month);
  const rows = await prisma.transaction.groupBy({
    by: ["categoryId"],
    where: {
      userId,
      type: "EXPENSE",
      deletedAt: null,
      date: { gte: start, lt: end },
    },
    _sum: { amount: true },
  });
  const cats = await prisma.category.findMany({
    where: { id: { in: rows.map((r) => r.categoryId) } },
    select: { id: true, name: true, color: true },
  });
  const total = rows.reduce((n, r) => n + num(r._sum.amount), 0);
  return rows
    .map((r) => {
      const c = cats.find((x) => x.id === r.categoryId);
      const amount = num(r._sum.amount);
      return {
        categoryId: r.categoryId,
        name: c?.name,
        color: c?.color,
        amount,
        percent: total ? +((amount / total) * 100).toFixed(1) : 0,
      };
    })
    .sort((a, b) => b.amount - a.amount);
}
export async function trends(userId, months) {
  const since = new Date();
  since.setUTCDate(1);
  since.setUTCHours(0, 0, 0, 0);
  since.setUTCMonth(since.getUTCMonth() - (months - 1));
  const rows = await prisma.$queryRaw`
SELECT to_char(date_trunc('month', "date"), 'YYYY-MM') AS month, "type",
SUM("amount")::float AS total
FROM "Transaction"
WHERE "userId" = ${userId} AND "deletedAt" IS NULL AND "date" >= ${since}
GROUP BY 1, 2 ORDER BY 1`;
  const map = new Map();
  for (const r of rows) {
    const m = map.get(r.month) ?? { month: r.month, income: 0, expense: 0 };
    m[r.type.toLowerCase()] = r.total;
    map.set(r.month, m);
  }
  return [...map.values()].map((m) => ({
    ...m,
    balance: +(m.income - m.expense).toFixed(2),
  }));
}
export const exportRows = (userId, { from, to }) =>
  prisma.transaction.findMany({
    where: {
      userId,
      deletedAt: null,
      ...((from || to) && { date: { gte: from, lte: to } }),
    },
    include: { category: { select: { name: true } } },
    orderBy: { date: "desc" },
  });
