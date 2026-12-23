FROM node:22-bookworm-slim

# Librerías necesarias para Chromium + tini
RUN apt-get update && apt-get install -y --no-install-recommends \
    libnss3 libnspr4 libatk1.0-0 libatk-bridge2.0-0 \
    libcups2 libdrm2 libxkbcommon0 libxcomposite1 \
    libxdamage1 libxfixes3 libxrandr2 libgbm1 \
    libasound2 libpango-1.0-0 libcairo2 \
    fonts-liberation tini \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
RUN chown -R node:node /app

COPY package.json package-lock.json ./
RUN npm ci

# Instalar Chromium como el usuario "node"
USER node
RUN npx puppeteer browsers install chrome

COPY --chown=node:node . .
RUN npm run build

ENTRYPOINT ["/usr/bin/tini", "--"]
CMD ["node", "dist/main.js"]