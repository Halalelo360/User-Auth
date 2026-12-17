FROM node:20-bookworm-slim

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY server.js openapi.js architecture.md requirements.md ./
COPY migrations ./migrations
COPY public ./public
COPY assets ./assets
COPY app.config.ts ./

ENV NODE_ENV=production
ENV PORT=3000
EXPOSE 3000

CMD ["node", "server.js"]
