FROM denoland/deno:bin-2.7.1 AS deno

FROM node:22-slim
COPY --from=deno /deno /usr/local/bin/deno

WORKDIR /app
COPY . .
RUN npm i -g bun && bun install

ENV COINGECKO_ENVIRONMENT=pro
EXPOSE 3000
CMD ["bun", "run", "start"]