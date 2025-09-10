"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Container = void 0;
class Container {
    static register(token, instance) {
        Container.services.set(token, instance);
    }
    static resolve(token) {
        const instance = Container.services.get(token);
        if (!instance)
            throw new Error(`Service not registered: ${token}`);
        return instance;
    }
}
exports.Container = Container;
Container.services = new Map();
