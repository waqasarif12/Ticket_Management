export class Container {
  private static services = new Map<any, any>();

  static register(token: any, instance: any) {
    Container.services.set(token, instance);
  }

  static resolve<T>(token: any): T {
    const instance = Container.services.get(token);
    if (!instance) throw new Error(`Service not registered: ${token}`);
    return instance;
  }
}
