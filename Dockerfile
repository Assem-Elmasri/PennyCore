FROM node:22-alpine AS deps

WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY prisma ./prisma
COPY prisma.config.ts ./

# generate needs the config to load; the URL is a placeholder and is never used to connect
RUN DATABASE_URL=postgresql://build:build@localhost:5432/build npx prisma generate
FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=prod
COPY --from=deps /app/node_modules ./node_modules
COPY package*.json prisma.config.ts ./
COPY prisma ./prisma
COPY src ./src
COPY --from=deps /app/src/generated ./src/generated
USER node
EXPOSE 3000
CMD ["sh", "-c", "npx prisma migrate deploy && node --import tsx src/server.js"]
.dockerignore
