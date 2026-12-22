import * as vm from 'node:vm';
import * as cheerio from 'cheerio';

export interface SandboxRequest {
  url: string;
}

export interface SandboxResponse {
  body: string;
  data: string;
  status: number;
  headers: Record<string, any>;
}

const EXECUTION_TIMEOUT_MS = 1000;

function extractFunctionName(code: string): string {
  const match = code.trim().match(/^(?:async\s+)?function\s+(\w+)\s*\(/);
  if (!match) {
    throw new Error(
      'El script debe declarar una función con formato: function nombre(request, response) { ... }',
    );
  }
  return match[1];
}

async function executeInSandbox(
  code: string,
  request: SandboxRequest,
  response: SandboxResponse,
): Promise<unknown> {
  const fnName = extractFunctionName(code);

  const wrappedCode = `
    ${code}
    ${fnName}(__request, __response);
  `;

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

  return await Promise.resolve(result);
}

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

export async function runPageResolver(
  code: string | undefined,
  request: SandboxRequest,
  response: SandboxResponse,
): Promise<string[]> {
  let rawLinks: unknown[];

  if (code && code.trim() !== '') {
    const result = await executeInSandbox(code, request, response);
    rawLinks = Array.isArray(result) ? result : [];
  } else {
    const $ = cheerio.load(response.body);
    rawLinks = $('a')
      .map((_, el) => $(el).attr('href'))
      .get();
  }

  const resolvedUrls = new Set<string>();
  for (const link of rawLinks) {
    if (typeof link !== 'string') continue;
    const trimmed = link.trim();
    if (!trimmed || trimmed.startsWith('#') || trimmed.startsWith('mailto:') || trimmed.startsWith('javascript:')) {
      continue;
    }
    try {
      const absoluteUrl = new URL(trimmed, request.url).href;
      if (absoluteUrl.startsWith('http://') || absoluteUrl.startsWith('https://')) {
        resolvedUrls.add(absoluteUrl);
      }
    } catch {
      // Ignorar URLs inválidas
    }
  }

  return Array.from(resolvedUrls);
}
