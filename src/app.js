import express from "express";
import helmet from "helmet";
import cors from "cors";
import compression from "compression";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import pinoHttp from "pino-http";
import swaggerUi from "swagger-ui-express";
import { parse } from "yaml";
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { env } from "./config/env.js";
import { logger } from "./config/logger.js";
import routes from "./routes.js";
// import { notFound } from './middlewares/notFound.js';
import { errorHandler } from "./middlewares/errorHandler.js";

export const app = express();

app.disable("x-powered-by"); // Disable the 'X-Powered-By' header for security reasons

app.use((req, res, next) => {
  req.id = req.headers["x-request-id"] || randomUUID();
  res.setHeader("X-Request-Id", req.id);
  next();
});

app.use(pinoHttp({ logger, genReqId: (req) => req.id })); // Use the request ID for logging

const openapi = parse(
  readFileSync(new URL("./docs/openapi.yaml", import.meta.url), "utf8"),
);
if (env.NODE_ENV !== "production")
  app.use("/docs", swaggerUi.serve, swaggerUi.setup(openapi));

app.use(helmet()); // Use Helmet to set various HTTP headers for security

app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));

app.use(compression()); // Use compression middleware to compress response bodies for all requests

app.use(express.json({ limit: "100kb" })); // Use express.json() middleware to parse
//  incoming JSON requests with a limit of 100kb

app.use(cookieParser());

app.use(
  "/api",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: true,
    legacyHeaders: false,
  }),
);

app.use("/api/v1", routes);

// app.use(notFound);

app.use(errorHandler);
