import { defineConfig } from "vitest/config";
export default defineConfig({
  test: {
    include: ["tests/**/*.test.js"],
    fileParallelism: false,
    // all test files share one database
    env: {
      NODE_ENV: "test",
      DATABASE_URL:
        "postgresql://postgres:postgres@localhost:5432/expense_test?schema=public",
      JWT_ACCESS_SECRET: "test-access-secret-test-access-secret-1234",
      JWT_REFRESH_SECRET: "test-refresh-secret-test-refresh-secret-123",
    },
  },
});
