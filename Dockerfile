FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
COPY prisma ./prisma
RUN npm ci

FROM node:22-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# A dummy DATABASE_URL is enough for `next build` (no DB access at build time).
ENV DATABASE_URL="file:./build.db"
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/prisma ./prisma

EXPOSE 3000

# Applies any pending migrations, then starts the server. The SQLite database
# and uploaded files are expected to live on mounted volumes (see docker-compose.yml).
CMD ["sh", "-c", "npx prisma migrate deploy && npm run start"]
