export abstract class RedisDataSource {
  abstract sIsMember(key: string, member: string): Promise<boolean>;
  abstract sAdd(key: string, member: string): Promise<void>;
  abstract hSet(key: string, value: string): Promise<void>;
  abstract hIncrBy(
    key: string,
    field: string,
    increment: number,
  ): Promise<number>;
  abstract del(...keys: string[]): Promise<void>;
  abstract smembers(key: string): Promise<string[]>;
  abstract hgetall(key: string): Promise<Record<string, string>>;
}
