// src/bootstrap.ts
import uWS from "uWebSockets.js"; // default import only
import { Container } from "./di-container";
import { handleRequest } from "./router";
import { Ctx } from "./context";
import type { HttpRequest, HttpResponse } from './context';

interface BootstrapOptions {
  port: number;
  baseUrl: string;
  serviceName: string;
  serviceVersion: string;
  docsUrl?: string;
  cors?: boolean;
  authentication?: Record<string, string>;
  modules: Record<string, any>;
}

export async function bootstrap(options: BootstrapOptions) {
  const app = uWS.App();

  type HttpRequest = any; 
  type HttpResponse = any;

  // CORS preflight
  app.options("/*", (res: HttpResponse, req: HttpRequest) => {
    if (options.cors) {
      res.writeHeader("Access-Control-Allow-Origin", "*");
      res.writeHeader(
        "Access-Control-Allow-Methods",
        "GET,POST,PUT,DELETE,OPTIONS"
      );
      res.writeHeader(
        "Access-Control-Allow-Headers",
        "Content-Type, Authorization, x-api-key"
      );
      res.writeStatus("204 No Content").end();
    }
  });

  Object.values(options.modules).forEach((Svc: any) => {
    Container.register(Svc, new Svc());
  });

  // Main route handler
  app.post(`${options.baseUrl}/*`, (res: HttpResponse, req: HttpRequest) =>  {
    const ctx = new Ctx(req, res);

    // Authentication
    if (options.authentication) {
      let authorized = false;
      for (const [header, secret] of Object.entries(options.authentication)) {
        const token = req.getHeader(header) as string;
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

    res.onData((chunk: ArrayBuffer, isLast: boolean) => {
      if (!ctx.body) ctx.body = "";
      ctx.body += Buffer.from(chunk).toString();

      if (isLast) {
        let parsedBody: any = {};
        try {
          parsedBody = ctx.body ? JSON.parse(ctx.body) : {};
        } catch {
          ctx.status = 400;
          return ctx.json({ error: "Invalid JSON" });
        }

        // Call handleRequest with all required arguments
        handleRequest(req, res, options.baseUrl, options.modules, ctx, parsedBody);
      }
    });
  });

  // Start server
  app.listen(options.port, (token: any) => {
    if (token) {
      console.log(
        `${options.serviceName} running at http://localhost:${options.port}${options.baseUrl}`
      );

      Object.values(options.modules).forEach((svc: any) => {
        console.log(
          `🚀 Service: ${svc.name} → methods: ${Object.getOwnPropertyNames(
            svc.prototype
          ).filter((m) => m !== "constructor")}`
        );
      });
    } else {
      console.error("❌ Failed to listen on port", options.port);
    }
  });
}
