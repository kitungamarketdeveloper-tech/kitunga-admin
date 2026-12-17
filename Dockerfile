FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY scripts scripts
COPY src src
COPY index.html vite.config.ts tsconfig.json ./
RUN npm run build
FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production PORT=8080
COPY --from=build /app/dist dist
COPY server.mjs ./
USER node
EXPOSE 8080
CMD ["node","server.mjs"]
