@"
import type { Express, RequestHandler } from "express";

/** Session middleware (no-op) */
export function getSession() {
  return ((_req, _res, next) => next()) as RequestHandler;
}

/** Auth setup (no-op) */
export async function setupAuth(_app: Express) {
  // no-op
}

/** Herkesi yetkili kabul et (GEÇİCİ) */
export const isAuthenticated: RequestHandler = (req, _res, next) => {
  (req as any).user = { claims: { sub: "local-admin" } };
  next();
};
"@ | Set-Content .\server\replitAuth.local.ts -Encoding UTF8
