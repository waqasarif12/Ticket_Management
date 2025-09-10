"use strict";
// src/context.ts
// Minimal, explicit request/response interfaces for uWebSockets usage.
// We define and export these locally to avoid depending on uWebSockets.js typings,
// which are inconsistent across package versions and can cause TS errors.
Object.defineProperty(exports, "__esModule", { value: true });
exports.Ctx = void 0;
exports.createContext = createContext;
class Ctx {
    constructor(req, res) {
        this.status = 200;
        this.req = req;
        this.res = res;
        // If bootstrap set user on req (e.g. req.user), pick it up:
        this.user = req.user;
    }
    setStatus(status) {
        this.status = status;
        // writeStatus expects a string like "204 No Content" in uWS; we keep minimal behavior
        if (this.res.writeStatus) {
            this.res.writeStatus(`${status}`);
        }
        return this;
    }
    setBody(body) {
        this.body = body;
        return this;
    }
    setUser(user) {
        this.user = user;
        return this;
    }
    json(data) {
        // prefer writeStatus then Content-Type header then end
        if (this.res.writeStatus)
            this.res.writeStatus(`${this.status}`);
        if (this.res.writeHeader)
            this.res.writeHeader("Content-Type", "application/json");
        // If res.end expects string, give JSON string
        this.res.end(JSON.stringify(data ?? null));
    }
}
exports.Ctx = Ctx;
function createContext(options) {
    const ctx = new Ctx(options.req, options.res);
    if (options.user)
        ctx.setUser(options.user);
    return ctx;
}
/* Re-export the types for other modules to import:
   import type { HttpRequest, HttpResponse, Ctx } from './context';
*/ 
