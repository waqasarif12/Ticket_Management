interface BootstrapOptions {
    port: number;
    baseUrl: string;
    serviceName: string;
    serviceVersion: string;
    docsUrl?: string;
    cors?: boolean;
    authentication?: Record<string, string>;
    modules: Record<string, any>;
}
export declare function bootstrap(options: BootstrapOptions): Promise<void>;
export {};
