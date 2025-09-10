"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.bootstrap = bootstrap;
// src/bootstrap.ts
const uWebSockets_js_1 = __importDefault(require("uWebSockets.js")); // default import only
const di_container_1 = require("./di-container");
const router_1 = require("./router");
const context_1 = require("./context");
async function bootstrap(options) {
    const app = uWebSockets_js_1.default.App();
    // CORS preflight
    app.options("/*", (res, req) => {
        if (options.cors) {
            res.writeHeader("Access-Control-Allow-Origin", "*");
            res.writeHeader("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
            res.writeHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, x-api-key");
            res.writeStatus("204 No Content").end();
        }
    });
    Object.values(options.modules).forEach((Svc) => {
        di_container_1.Container.register(Svc, new Svc());
    });
    // Main route handler
    app.any(`${options.baseUrl}/*`, (res, req) => {
        const ctx = new context_1.Ctx(req, res);
        // Authentication
        if (options.authentication) {
            let authorized = false;
            for (const [header, secret] of Object.entries(options.authentication)) {
                const token = req.getHeader(header);
                if (token && token === secret) {
                    ctx.user = { id: "api-user" };
                    authorized = true;
                    break;
                }
            }
            if (!authorized) {
                ctx.status = 401;
                return ctx.json({ error: "Unauthorized" });
            }
        }
        // Docs route
        if (options.docsUrl && req.getUrl() === options.docsUrl) {
            return ctx.json({
                name: options.serviceName,
                version: options.serviceVersion,
                baseUrl: options.baseUrl,
                modules: Object.keys(options.modules),
            });
        }
        res.onData((chunk, isLast) => {
            if (!ctx.body)
                ctx.body = "";
            ctx.body += Buffer.from(chunk).toString();
            if (isLast) {
                let parsedBody = {};
                try {
                    parsedBody = ctx.body ? JSON.parse(ctx.body) : {};
                }
                catch {
                    ctx.status = 400;
                    return ctx.json({ error: "Invalid JSON" });
                }
                // Call handleRequest with all required arguments
                (0, router_1.handleRequest)(req, res, options.baseUrl, options.modules, ctx, parsedBody);
            }
        });
    });
    // Start server
    app.listen(options.port, (token) => {
        if (token) {
            console.log(`${options.serviceName} running at http://localhost:${options.port}${options.baseUrl}`);
            Object.values(options.modules).forEach((svc) => {
                console.log(`🚀 Service: ${svc.name} → methods: ${Object.getOwnPropertyNames(svc.prototype).filter((m) => m !== "constructor")}`);
            });
        }
        else {
            console.error("❌ Failed to listen on port", options.port);
        }
    });
}
