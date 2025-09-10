export declare class Container {
    private services;
    resolve<T>(cls: new (...args: any[]) => T): T;
}
export declare const container: Container;
