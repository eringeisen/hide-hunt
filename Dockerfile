FROM node:24-slim
WORKDIR /srv
COPY server/package.json server/package-lock.json server/
RUN npm ci --prefix server --omit=dev
COPY server server
COPY game game
ENV DATA_DIR=/data
CMD ["node","server/server.js"]
