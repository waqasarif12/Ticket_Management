"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Validate = Validate;
exports.getValidator = getValidator;
require("reflect-metadata");
const ajv_1 = __importDefault(require("ajv"));
const ajv = new ajv_1.default();
const VALIDATION_METADATA_KEY = Symbol('validation');
function Validate(schema) {
    const validateFn = ajv.compile(schema);
    return function (target, propertyKey) {
        Reflect.defineMetadata(VALIDATION_METADATA_KEY, validateFn, target, propertyKey);
    };
}
function getValidator(target, propertyKey) {
    return Reflect.getMetadata(VALIDATION_METADATA_KEY, target, propertyKey);
}
