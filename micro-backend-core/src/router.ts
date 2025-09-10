import type { HttpRequest, HttpResponse } from './context';
import { Ctx } from './context';
import { Container } from "./di-container"; // your DI container
import { isService } from "./decorators";
import { getValidator } from "./Validate";

export async function handleRequest(
  req: HttpRequest,
  res: HttpResponse,
  baseUrl: string,
  modules: Record<string, any>,
  ctx?: Ctx,
  parsedBody?: any
) {
  const url = (req.getUrl?.() ?? "/") as string;
  const method = req.getMethod?.() ?? "GET";

  if (!url.startsWith(baseUrl)) {
    res.writeStatus?.("404 Not Found");
    return res.end("Not Found");
  }

  const parts = url.replace(baseUrl, "").split("/").filter(Boolean);
  const [serviceName, methodName] = parts;

  const ServiceClass = Object.values(modules).find(
    (cls: any) => cls.name.toLowerCase() === serviceName?.toLowerCase()
  );

  if (!ServiceClass || !isService(ServiceClass)) {
    res.writeStatus?.("404 Not Found");
    return res.end("Service Not Found");
  }

  const instance: any = Container.resolve(ServiceClass as any);

  if (typeof instance[methodName] !== "function") {
    res.writeStatus?.("404 Not Found");
    return res.end("Method Not Found");
  }

  // Handle body for POST/PUT/PATCH
  if (!parsedBody && ["POST", "PUT", "PATCH"].includes(method)) {
    parsedBody = await new Promise((resolve, reject) => {
      let raw = "";
      res.onData?.((chunk: ArrayBuffer, isLast: boolean) => {
        raw += Buffer.from(chunk).toString();
        if (isLast) {
          try {
            resolve(raw ? JSON.parse(raw) : {});
          } catch (err) {
            reject(err);
          }
        }
      });
    });
  }

  ctx = ctx ?? new Ctx(req, res);

  try {
    // Run JSON schema validation if available
    const validator = getValidator(ServiceClass.prototype, methodName);
    if (validator && parsedBody) {
      const valid = validator(parsedBody);
      if (!valid) {
        ctx.status = 400;
        return ctx.json({ error: "Validation failed", details: validator.errors });
      }
    }

    const args = [ctx];
    if (parsedBody) args.push(parsedBody);
    const result = await instance[methodName](...args);

    if (!res.aborted) {
      ctx.json(result);
    }
  } catch (err: any) {
    ctx.status = 500;
    ctx.json({ error: err.message });
  }
}
