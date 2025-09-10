import { IncomingMessage, ServerResponse } from 'http';
export declare class Ctx {
    req: IncomingMessage;
    res: ServerResponse;
    constructor(req: IncomingMessage, res: ServerResponse);
    private statusCode;
    set status(code: number);
    get headers(): any;
    get method(): any;
    get url(): any;
    get user(): any;
    json(data: any): void;
}
