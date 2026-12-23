import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Cron, CronExpression } from '@nestjs/schedule';
import { Model } from 'mongoose';
import axios from 'axios';
import { Site } from '../schemas/site.schema';
import { Snapshot } from '../schemas/snapshot.schema';
import { CrawledDocument } from '../schemas/crawled-document.schema';
import { runDocumentExtractor, runPageResolver } from './sandbox.helper';

const MAX_PAGES_PER_CRAWL = 100;

@Injectable()
export class CrawlerService implements OnModuleInit {
  private readonly logger = new Logger(CrawlerService.name);
  private isTickRunning = false;

  constructor(
    @InjectModel(Site.name) private siteModel: Model<Site>,
    @InjectModel(Snapshot.name) private snapshotModel: Model<Snapshot>,
    @InjectModel(CrawledDocument.name) private docModel: Model<CrawledDocument>,
  ) {}

  @Cron(CronExpression.EVERY_MINUTE)
  async handleScheduledCrawls() {
    // Evita superponer ejecuciones si un tick anterior todavía está procesando
    if (this.isTickRunning) return;
    this.isTickRunning = true;

    try {
        // Obtener aquellos sitios registrados que tienen el estado del crawling en 'running'
      const sites = await this.siteModel
        .find({ crawlStatus: { $ne: 'running' } })
        .exec();

      const now = Date.now();

      for (const site of sites) {
        // Convertir los minutos del captureFrequency en milisegundos
        const frequencyMs = site.captureFrequency * 60 * 1000;
        const lastRun = site.lastCrawledAt ? new Date(site.lastCrawledAt).getTime() : 0;

        // Si nunca se crawleó, o si ya pasó el intervalo configurado, lo ejecutamos
        if (!site.lastCrawledAt || now - lastRun >= frequencyMs) {
          await this.crawlSite(site);
        }
      }
    } catch (error) {
      this.logger.error('Error en el scheduler de crawling', error);
    } finally {
      this.isTickRunning = false;
    }
  }

  async crawlSite(site: Site) {
    this.logger.log(`Iniciando captura para "${site.name}" (${site.url}) - Nivel máx: ${site.depthLevel}`);

    // Marcamos el sitio como 'running' para evitar colisiones
    await this.siteModel.findByIdAndUpdate(site._id, { crawlStatus: 'running' }).exec();

    const snapshot = await this.snapshotModel.create({
      siteId: site._id,
      userId: site.userId,
      startedAt: new Date(),
      status: 'running',
      pagesVisited: 0,
    });

    const visited = new Set<string>();
    const seenDocs = new Set<string>();
    const queue: Array<{ url: string; depth: number }> = [{ url: site.url, depth: 1 }];
    const docsToInsert: Record<string, any>[] = [];

    try {
      while (queue.length > 0 && visited.size < MAX_PAGES_PER_CRAWL) {
        const current = queue.shift()!;

        if (visited.has(current.url)) continue;
        visited.add(current.url);

        try {
          const res = await axios.get<string>(current.url, {
            timeout: 25000,
            responseType: 'text',
            headers: {
              'User-Agent': 'SearchServiceSpecCrawler/1.0',
            },
          });

          const contentType = String(res.headers['content-type'] || '');
          if (!contentType.includes('text/html') && !contentType.includes('application/xhtml')) {
            continue;
          }

          const html = typeof res.data === 'string' ? res.data : String(res.data);
          const request = { url: current.url };
          const response = {
            body: html,
            data: html,
            status: res.status,
            headers: res.headers,
          };

          // 1. Extraer documentos con el script del usuario
          const extractedItems = await runDocumentExtractor(
            site.documentExtractor,
            request,
            response,
          );

          for (const item of extractedItems) {
            const docUrl = String(item.url || current.url);
            const docName = String(item.name || item.title || '');
            const docKey = `${docUrl}::${docName}`;

            if (seenDocs.has(docKey)) continue;
            seenDocs.add(docKey);

            docsToInsert.push({
              snapshotId: snapshot._id,
              siteId: site._id,
              userId: site.userId,
              url: docUrl,
              name: docName,
              description: String(item.description || ''),
              data: item,
              searchableText: this.buildSearchableText(item),
            });
          }

          // 2. Si todavía no llegamos al límite de profundidad, resolvemos enlaces
          if (current.depth < site.depthLevel) {
            const links = await runPageResolver(site.pageResolver, request, response);
            for (const link of links) {
              if (!visited.has(link)) {
                queue.push({ url: link, depth: current.depth + 1 });
              }
            }
          }
        } catch (pageError: any) {
          // Si falla una subpágina puntual, la registramos y seguimos con el resto de la cola
          this.logger.warn(`Error al visitar ${current.url}: ${pageError.message}`);
        }
      }

      if (docsToInsert.length > 0) {
        await this.docModel.insertMany(docsToInsert);
      }

      await this.snapshotModel.findByIdAndUpdate(snapshot._id, {
        status: 'completed',
        finishedAt: new Date(),
        pagesVisited: visited.size,
      }).exec();

      await this.siteModel.findByIdAndUpdate(site._id, {
        crawlStatus: 'idle',
        lastCrawledAt: new Date(),
      }).exec();

      this.logger.log(
        `Captura finalizada para "${site.name}": ${visited.size} páginas visitadas, ${docsToInsert.length} documentos extraídos.`,
      );
    } catch (error: any) {
      this.logger.error(`Falló la captura de "${site.name}": ${error.message}`);

      await this.snapshotModel.findByIdAndUpdate(snapshot._id, {
        status: 'failed',
        finishedAt: new Date(),
        pagesVisited: visited.size,
        errorMessage: error.message,
      }).exec();

      // Actualizamos lastCrawledAt incluso en error para esperar captureFrequency antes de reintentar
      await this.siteModel.findByIdAndUpdate(site._id, {
        crawlStatus: 'error',
        lastCrawledAt: new Date(),
      }).exec();
    }
  }

  /**
   * Aplana todos los valores de texto del objeto extraído para alimentar el índice $text de MongoDB.
   */
  private buildSearchableText(item: Record<string, any>): string {
    const parts: string[] = [];

    const collect = (value: unknown) => {
      if (typeof value === 'string' || typeof value === 'number') {
        parts.push(String(value));
      } else if (Array.isArray(value)) {
        value.forEach(collect);
      } else if (value && typeof value === 'object') {
        Object.values(value).forEach(collect);
      }
    };

    collect(item);
    return parts.join(' ');
  }

  async onModuleInit() {
    await this.siteModel
      .updateMany({ crawlStatus: 'running' }, { crawlStatus: 'idle' })
      .exec();
  }
}
