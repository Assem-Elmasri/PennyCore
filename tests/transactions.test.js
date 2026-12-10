import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import { app } from "../src/app.js";
import { prisma } from "../src/config/db.js";
let token, categoryId;
const email = `test-${Date.now()}@example.com`;
beforeAll(async () => {
  const reg = await request(app)
    .post("/api/v1/auth/register")
    .send({ email, name: "Tester", password: "supersecret1" });
  token = reg.body.data.accessToken;
  const cat = await request(app)
    .post("/api/v1/categories")
    .set("Authorization", `Bearer ${token}`)
    .send({ name: "Food", type: "EXPENSE" });
  categoryId = cat.body.data.id;
});
afterAll(async () => {
  await prisma.user.deleteMany({ where: { email } }); // cascades to all child rows
  await prisma.$disconnect();
});
describe("transactions", () => {
  it("rejects unauthenticated requests", async () => {
    const res = await request(app).get("/api/v1/transactions");
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });
  it("validates the body", async () => {
    const res = await request(app)
      .post("/api/v1/transactions")
      .set("Authorization", `Bearer ${token}`)
      .send({ amount: -5 });
    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });
  it("creates and lists a transaction", async () => {
    const created = await request(app)
      .post("/api/v1/transactions")
      .set("Authorization", `Bearer ${token}`)
      .send({
        type: "EXPENSE",
        amount: 12.5,
        categoryId,
        date: "2026-12-01",
        note: "Lunch",
      });
    expect(created.status).toBe(201);
    const list = await request(app)
      .get("/api/v1/transactions?limit=10")
      .set("Authorization", `Bearer ${token}`);
    expect(list.status).toBe(200);
    expect(list.body.meta.total).toBe(1);
    expect(list.body.data[0].amount).toBe("12.5");
  });
  it("returns 409 for a duplicate category name", async () => {
    const res = await request(app)
      .post("/api/v1/categories")
      .set("Authorization", `Bearer ${token}`)
      .send({ name: "Food", type: "EXPENSE" });
    expect(res.status).toBe(409);
  });
});
