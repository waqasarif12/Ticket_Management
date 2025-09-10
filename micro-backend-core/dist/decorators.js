"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Service = Service;
exports.isService = isService;
// src/decorators.ts
function Service(target) {
    target.prototype.__isService = true;
}
function isService(target) {
    return !!target.prototype?.__isService;
}
