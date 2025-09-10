// src/decorators.ts
export function Service(target: any) {
  target.prototype.__isService = true;
}

export function isService(target: any) {
  return !!target.prototype?.__isService;
}