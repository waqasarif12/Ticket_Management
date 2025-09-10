import { IncomingMessage, ServerResponse } from 'http';
export declare function handleRequest(req: IncomingMessage, res: ServerResponse, baseUrl: string, modules: Record<string, any>): Promise<any>;
