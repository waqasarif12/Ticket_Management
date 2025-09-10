"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Validate = Validate;
const ajv_1 = __importDefault(require("ajv"));
const ajv = new ajv_1.default();
function Validate(schema) {
    const validateFn = ajv.compile(schema);
    return function (target, propertyKey, descriptor) {
        const originalMethod = descriptor.value;
        descriptor.value = async function (ctx, data) {
            if (!validateFn(data)) {
                ctx.status = 400;
                return {
                    error: "Validation failed",
                    details: validateFn.errors
                };
            }
            return originalMethod.apply(this, [ctx, data]);
        };
        return descriptor;
    };
}
