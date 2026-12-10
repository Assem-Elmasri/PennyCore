import { ApiError } from "../../utils/ApiError.js";
import { currentMonth, monthRange } from "../../utils/date.js";
import * as repo from "./budgets.repository.js";
import * as categoriesRepo from "../categories/categories.repository.js";
export async function listWithProgress(userId, month = currentMonth()) {
  const { start, end } = monthRange(month);
  const [budgets, spentRows] = await Promise.all([
    repo.list(userId),
    repo.spentByCategory(userId, start, end),
  ]);
  const spentMap = new Map(
    spentRows.map((r) => [r.categoryId, Number(r._sum.amount ?? 0)]),
  );
  return budgets.map((b) => {
    const limit = Number(b.monthlyLimit);
    const spent = spentMap.get(b.categoryId) ?? 0;
    return {
      ...b,
      month,
      spent,
      remaining: +(limit - spent).toFixed(2),
      percentUsed: +((spent / limit) * 100).toFixed(1),
      overBudget: spent > limit,
    };
  });
}
export async function create(userId, { categoryId, monthlyLimit }) {
  const cat = await categoriesRepo.findOne(userId, categoryId);
  if (!cat) throw ApiError.badRequest("Category not found");
  if (cat.type !== "EXPENSE")
    throw ApiError.badRequest("Budgets apply to expense categories only");
  return repo.create({ userId, categoryId, monthlyLimit }); // duplicate -> P2002 -> 409
}

async function getOwned(userId, id) {
  const b = await repo.findOne(userId, id);
  if (!b) throw ApiError.notFound("Budget not found");
  return b;
}
export async function update(userId, id, data) {
  await getOwned(userId, id);
  return repo.update(id, data);
}
export async function remove(userId, id) {
  await getOwned(userId, id);
  await repo.softDelete(id);
}
