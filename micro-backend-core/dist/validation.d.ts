import 'reflect-metadata';
import { JSONSchemaType } from 'ajv';
export declare function Validate<T>(schema: JSONSchemaType<T>): (target: any, propertyKey: string) => void;
export declare function getValidator(target: any, propertyKey: string): any;
