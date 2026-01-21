FROM oven/bun:1.1.7

WORKDIR /app

COPY package.json bun.lockb ./

RUN bun install --production

COPY . .

EXPOSE 3000

CMD ["bun", "src/server.ts"]
