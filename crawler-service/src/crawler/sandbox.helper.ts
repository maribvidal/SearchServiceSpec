import * as vm from 'node:vm';
import * as cheerio from 'cheerio';

export interface SandboxRequest {
  url: string;
}

export interface SandboxResponse {
  body: string;
  data: string; // Alias cómodo por si el usuario escribe response.data
  status: number;
  headers: Record<string, any>;
}

const EXECUTION_TIMEOUT_MS = 1000;

/**
 * Extrae el nombre de la función declarada (ej: "extract" o "pageResolver")
 * respetando el mismo formato que valida el frontend.
 */
function extractFunctionName(code: string): string {
  const match = code.trim().match(/^(?:async\s+)?function\s+(\w+)\s*\(/);
  if (!match) {
    throw new Error('El script debe declarar una función con formato: function nombre(request, response) { ... }');
  }
  return match[1];
}

/**
 * Ejecuta una función del usuario dentro de un contexto aislado de Node.js (vm).
 */
async function executeInSandbox(
  code: string,
  request: SandboxRequest,
  response: SandboxResponse,
): Promise<unknown> {
  const fnName = extractFunctionName(code);

  // Envolvemos el código del usuario para declarar la función y luego invocarla
  const wrappedCode = `
    ${code}
    ${fnName}(__request, __response);
  `;

  // Contexto mínimo: solo exponemos cheerio y los datos de la petición/respuesta
  const sandbox = {
    cheerio,
    URL,
    URLSearchParams,
    __request: request,
    __response: response,
  };

  const context = vm.createContext(sandbox);

  const result = vm.runInContext(wrappedCode, context, {
    timeout: EXECUTION_TIMEOUT_MS,
  });

  // Soportamos tanto funciones síncronas como "async function"
  return await Promise.resolve(result);
}

/**
 * Ejecuta el documentExtractor y garantiza que siempre retorne un array de objetos.
 */
export async function runDocumentExtractor(
  code: string,
  request: SandboxRequest,
  response: SandboxResponse,
): Promise<Record<string, any>[]> {
  const result = await executeInSandbox(code, request, response);

  if (Array.isArray(result)) {
    return result.filter((item) => item && typeof item === 'object');
  }

  if (result && typeof result === 'object') {
    return [result as Record<string, any>];
  }

  return [];
}

/**
 * Ejecuta el pageResolver (o extrae <a href> por defecto si no fue provisto)
 * y normaliza todas las URLs encontradas a formato absoluto.
 */
export async function runPageResolver(
  code: string | undefined,
  request: SandboxRequest,
  response: SandboxResponse,
): Promise<string[]> {
  const isDefaultResolver = !code || code.trim() === '';
  let rawLinks: unknown[];

  if (!isDefaultResolver) {
    const result = await executeInSandbox(code, request, response);
    rawLinks = Array.isArray(result) ? result : [];
  } else {
    // Comportamiento por defecto: seguir todos los tags <a href="...">
    const $ = cheerio.load(response.body);
    rawLinks = $('a')
      .map((_, el) => $(el).attr('href'))
      .get();
  }

  const baseHost = new URL(request.url).hostname;
  const resolvedUrls = new Set<string>();

  for (const link of rawLinks) {
    if (typeof link !== 'string') continue;
    const trimmed = link.trim();
    if (
      !trimmed ||
      trimmed.startsWith('#') ||
      trimmed.startsWith('mailto:') ||
      trimmed.startsWith('javascript:')
    ) {
      continue;
    }

    try {
      const parsed = new URL(trimmed, request.url);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        continue;
      }
      // Si el usuario no escribió un pageResolver propio, no salimos del mismo dominio
      if (isDefaultResolver && parsed.hostname !== baseHost) {
        continue;
      }
      resolvedUrls.add(parsed.href);
    } catch {
      // Ignoramos URLs malformadas
    }
  }

  return Array.from(resolvedUrls);
}