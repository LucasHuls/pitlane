FROM oven/bun:1-alpine
RUN apk add --no-cache openssl
WORKDIR /app
COPY package.json ./
COPY prisma ./prisma
RUN bun install
RUN bunx prisma generate
COPY src ./src
EXPOSE 3001
CMD ["bun", "src/index.ts"]
