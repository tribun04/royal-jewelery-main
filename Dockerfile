FROM node:22-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ARG VITE_GOOGLE_CLIENT_ID=
ENV VITE_API_URL=/api
ENV VITE_GOOGLE_CLIENT_ID=${VITE_GOOGLE_CLIENT_ID}
RUN npm run build:frontend

FROM node:22-slim AS runtime
WORKDIR /app/server
ENV NODE_ENV=production
ENV PORT=8080
COPY server/package.json server/package-lock.json ./
RUN npm ci
COPY server/index.js ./index.js
COPY server/src ./src
COPY server/scripts ./scripts
COPY server/data ./data
COPY server/sql ./sql
COPY --from=build /app/dist /app/dist
EXPOSE 8080
CMD ["node", "index.js"]
