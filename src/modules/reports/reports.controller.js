import { stringify } from "csv-stringify/sync";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { ok } from "../../utils/response.js";
import * as service from "./reports.service.js";
export const summary = asyncHandler(async (req, res) =>
  res.json(ok(await service.summary(req.user.id, req.validated.query.month))),
);
export const byCategory = asyncHandler(async (req, res) =>
  res.json(
    ok(await service.byCategory(req.user.id, req.validated.query.month)),
  ),
);
export const trends = asyncHandler(async (req, res) =>
  res.json(ok(await service.trends(req.user.id, req.validated.query.months))),
);
export const exportCsv = asyncHandler(async (req, res) => {
  const rows = await service.exportRows(req.user.id, req.validated.query);
  const csv = stringify(
    rows.map((t) => ({
      date: t.date.toISOString().slice(0, 10),
      type: t.type,
      category: t.category.name,
      amount: t.amount.toString(),
      note: t.note ?? "",
    })),
    { header: true },
  );
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader(
    "Content-Disposition",
    'attachment; filename="transactions.csv"',
  );
  res.send(csv);
});
