"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Ctx = exports.isService = exports.Service = exports.bootstrap = exports.Container = void 0;
require("reflect-metadata");
// src/index.ts
var di_container_1 = require("./di-container");
Object.defineProperty(exports, "Container", { enumerable: true, get: function () { return di_container_1.Container; } });
var bootstrap_1 = require("./bootstrap");
Object.defineProperty(exports, "bootstrap", { enumerable: true, get: function () { return bootstrap_1.bootstrap; } });
var decorators_1 = require("./decorators");
Object.defineProperty(exports, "Service", { enumerable: true, get: function () { return decorators_1.Service; } });
Object.defineProperty(exports, "isService", { enumerable: true, get: function () { return decorators_1.isService; } });
var context_1 = require("./context");
Object.defineProperty(exports, "Ctx", { enumerable: true, get: function () { return context_1.Ctx; } });
