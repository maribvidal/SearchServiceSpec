import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import * as puppeteer from 'puppeteer';

export interface RenderedPage {
  html: string;
  status: number;
  headers: Record<string, string>;
}

@Injectable()
export class PuppeteerService implements OnModuleDestroy {
  private readonly logger = new Logger(PuppeteerService.name);
  private browser: puppeteer.Browser | null = null;

  // Abre el navegador una sola vez y lo reutiliza en las siguientes URLs
  private async getBrowser(): Promise<puppeteer.Browser> {
    if (!this.browser || !this.browser.connected) {
      this.browser = await puppeteer.launch({
        headless: true,
        executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || undefined,
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-gpu',
          '--disable-software-rasterizer',
        ],
      });
    }
    return this.browser;
  }

  async fetchRenderedHtml(url: string): Promise<RenderedPage> {
    const browser = await this.getBrowser();
    const context = await browser.createBrowserContext();

    try {
      const page = await context.newPage();
      await page.setUserAgent('SearchServiceSpecCrawler/1.0');

      // Bloqueamos imágenes, fuentes, CSS y media para acelerar el renderizado
      await page.setRequestInterception(true);
      page.on('request', (request) => {
        const blockedTypes = ['image', 'font', 'stylesheet', 'media'];
        if (blockedTypes.includes(request.resourceType())) {
          request.abort();
        } else {
          request.continue();
        }
      });

      const res = await page.goto(url, {
        waitUntil: 'networkidle2',
        timeout: 25000,
      });

      // Obtenemos el HTML final después de ejecutarse el JavaScript
      const html = await page.content();

      return {
        html,
        status: res?.status() ?? 200,
        headers: res?.headers() ?? {},
      };
    } finally {
      // Fundamental: cerrar siempre el contexto aunque falle la página
      await context.close();
    }
  }

  // Si se apaga el microservicio, cerramos Chromium limpiamente
  async onModuleDestroy() {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
      this.logger.log('Instancia de Chromium cerrada.');
    }
  }
}