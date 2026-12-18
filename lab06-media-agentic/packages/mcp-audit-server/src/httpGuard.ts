import type { IncomingMessage, ServerResponse } from 'node:http';

const DEFAULT_ALLOWED_ORIGINS = new Set([
  'http://127.0.0.1:5173',
  'http://localhost:5173',
  'http://127.0.0.1:8080',
]);

export const MCP_LOCAL_HOST = '127.0.0.1';

/**
 * Exercise 2.1: Streamable HTTP Origin Header Validation
 * Rejects cross-origin DNS rebinding attempts with HTTP 403 Forbidden.
 */
export function validateStreamableHttpOrigin(
  originHeader: string | undefined,
  allowedOrigins: Set<string> = DEFAULT_ALLOWED_ORIGINS,
): { allowed: boolean; status: 200 | 403; reason?: string } {
  if (!originHeader) {
    return { allowed: true, status: 200 };
  }

  if (!allowedOrigins.has(originHeader)) {
    return {
      allowed: false,
      status: 403,
      reason: `Forbidden Origin: ${originHeader}`,
    };
  }

  return { allowed: true, status: 200 };
}

export function applyOriginGuard(req: IncomingMessage, res: ServerResponse): boolean {
  const check = validateStreamableHttpOrigin(req.headers.origin);
  if (!check.allowed) {
    res.writeHead(403, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: check.reason }));
    return false;
  }
  return true;
}
