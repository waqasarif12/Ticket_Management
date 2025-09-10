import 'reflect-metadata';
import Ajv, { JSONSchemaType } from 'ajv';

const ajv = new Ajv();
const VALIDATION_METADATA_KEY = Symbol('validation');

export function Validate<T>(schema: JSONSchemaType<T>) {
  const validateFn = ajv.compile(schema);

  return function (target: any, propertyKey: string) {
    Reflect.defineMetadata(VALIDATION_METADATA_KEY, validateFn, target, propertyKey);
  };
}

export function getValidator(target: any, propertyKey: string) {
  return Reflect.getMetadata(VALIDATION_METADATA_KEY, target, propertyKey);
}
