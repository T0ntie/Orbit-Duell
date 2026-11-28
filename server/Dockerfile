# Bild für Fly.io: Server plus Spiel-Datei. Gebaut wird aus dem Hauptordner (siehe fly.toml).
FROM node:22-alpine
WORKDIR /app
COPY server/package.json server/package-lock.json server/
RUN cd server && npm ci --omit=dev
COPY server/server.js server/
COPY Orbit-Duell.html ./
ENV PORT=8080 NODE_ENV=production
EXPOSE 8080
CMD ["node", "server/server.js"]
