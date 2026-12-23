FROM node:22-bookworm-slim

# Librerías necesarias para Chromium + tini
RUN apt-get update && apt-get install -y --no-install-recommends \
    libnss3 libnspr4 libatk1.0-0 libatk-bridge2.0-0 \
    libcups2 libdrm2 libxkbcommon0 libxcomposite1 \
    libxdamage1 libxfixes3 libxrandr2 libgbm1 \
    libasound2 libpango-1.0-0 libcairo2 \
    fonts-liberation tini \
    && rm -rf /var/lib/apt/lists/*

# Usuario no-root para ejecutar Chromium de forma segura
RUN useradd -m -u 1000 pwuser
WORKDIR /app
RUN chown -R pwuser:pwuser /app

COPY package.json package-lock.json ./
RUN npm ci

# Instalar Chromium como pwuser (si se hace como root, pwuser no lo encuentra)
USER pwuser
RUN npx puppeteer browsers install chrome

COPY --chown=pwuser:pwuser . .
RUN npm run build

ENTRYPOINT ["/usr/bin/tini", "--"]
CMD ["node", "dist/main.js"]
