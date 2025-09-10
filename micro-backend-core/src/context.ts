// src/context.ts
// Minimal, explicit request/response interfaces for uWebSockets usage.
// We define and export these locally to avoid depending on uWebSockets.js typings,
// which are inconsistent across package versions and can cause TS errors.

export type HttpRequest = {
  // methods we use from uWebSockets request
  getUrl?: () => string;               // uWS: req.getUrl()
  getMethod?: () => string;            // uWS: req.getMethod()
  getHeader?: (name: string) => string | undefined; // uWS: req.getHeader()
  // fallback raw properties (rarely used)
  url?: string;
  method?: string;
  headers?: Record<string, string>;
  // allow arbitrary additional properties (e.g. user)
  [k: string]: any;
};

export type HttpResponse = {
  // methods we use from uWebSockets response
  writeHeader?: (name: string, value: string) => void;
  writeStatus?: (status: string) => void;
  end: (data?: string) => void;
  onData?: (cb: (chunk: ArrayBuffer, isLast: boolean) => void) => void;
  onAborted?: (cb: () => void) => void;
  // aborted flag (uWS exposes `res.aborted`)
  aborted?: boolean;
  // allow arbitrary additional properties
  [k: string]: any;
};

export class Ctx {
  req: HttpRequest;
  res: HttpResponse;
  status: number = 200;
  user?: any;
  body?: string;

  constructor(req: HttpRequest, res: HttpResponse) {
    this.req = req;
    this.res = res;
    // If bootstrap set user on req (e.g. req.user), pick it up:
    this.user = (req as any).user;
  }

  setStatus(status: number) {
    this.status = status;
    // writeStatus expects a string like "204 No Content" in uWS; we keep minimal behavior
    if (this.res.writeStatus) {
      this.res.writeStatus(`${status}`);
    }
    return this;
  }

  setBody(body: string) {
    this.body = body;
    return this;
  }

  setUser(user: any) {
    this.user = user;
    return this;
  }

  json(data: any) {
    // prefer writeStatus then Content-Type header then end
    if (this.res.writeStatus) this.res.writeStatus(`${this.status}`);
    if (this.res.writeHeader) this.res.writeHeader("Content-Type", "application/json");
    // If res.end expects string, give JSON string
    this.res.end(JSON.stringify(data ?? null));
  }
}

export interface ContextOptions {
  req: HttpRequest;
  res: HttpResponse;
  user?: any;
}
export function createContext(options: ContextOptions): Ctx {
  const ctx = new Ctx(options.req, options.res);
  if (options.user) ctx.setUser(options.user);
  return ctx;
}

/* Re-export the types for other modules to import:
   import type { HttpRequest, HttpResponse, Ctx } from './context';
*/