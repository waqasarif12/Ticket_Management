"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleRequest = handleRequest;
const context_1 = require("./context");
const di_container_1 = require("./di-container"); // your DI container
const decorators_1 = require("./decorators");
const Validate_1 = require("./Validate");
async function handleRequest(req, res, baseUrl, modules, ctx, parsedBody) {
    const url = (req.getUrl?.() ?? "/");
    const method = req.getMethod?.() ?? "GET";
    if (!url.startsWith(baseUrl)) {
        res.writeStatus?.("404 Not Found");
        return res.end("Not Found");
    }
    const parts = url.replace(baseUrl, "").split("/").filter(Boolean);
    const [serviceName, methodName] = parts;
    const ServiceClass = Object.values(modules).find((cls) => cls.name.toLowerCase() === serviceName?.toLowerCase());
    if (!ServiceClass || !(0, decorators_1.isService)(ServiceClass)) {
        res.writeStatus?.("404 Not Found");
        return res.end("Service Not Found");
    }
    const instance = di_container_1.Container.resolve(ServiceClass);
    if (typeof instance[methodName] !== "function") {
        res.writeStatus?.("404 Not Found");
        return res.end("Method Not Found");
    }
    // Handle body for POST/PUT/PATCH
    if (!parsedBody && ["POST", "PUT", "PATCH"].includes(method)) {
        parsedBody = await new Promise((resolve, reject) => {
            let raw = "";
            res.onData?.((chunk, isLast) => {
                raw += Buffer.from(chunk).toString();
                if (isLast) {
                    try {
                        resolve(raw ? JSON.parse(raw) : {});
                    }
                    catch (err) {
                        reject(err);
                    }
                }
            });
        });
    }
    ctx = ctx ?? new context_1.Ctx(req, res);
    try {
        // Run JSON schema validation if available
        const validator = (0, Validate_1.getValidator)(ServiceClass.prototype, methodName);
        if (validator && parsedBody) {
            const valid = validator(parsedBody);
            if (!valid) {
                ctx.status = 400;
                return ctx.json({ error: "Validation failed", details: validator.errors });
            }
        }
        const args = [ctx];
        if (parsedBody)
            args.push(parsedBody);
        const result = await instance[methodName](...args);
        if (!res.aborted) {
            ctx.json(result);
        }
    }
    catch (err) {
        ctx.status = 500;
        ctx.json({ error: err.message });
    }
}
