import { Redis as UpstashRedis } from "@upstash/redis";
import { createClient } from "redis";

type RedisHSet = {
  [key: string]: number;
};

interface IRedisClient {
  sIsMember(key: string, member: string): Promise<number | boolean>;
  sAdd(key: string, member: string): Promise<number>;
  hSet(key: string, value: RedisHSet): Promise<any>;
  hIncrBy(key: string, field: string, increment: number): Promise<number>;
  del(key: string | string[]): Promise<number>;
  smembers(key: string): Promise<string[]>;
  hgetall(key: string): Promise<any>;
}
export class RedisData {
  private static instance: IRedisClient;
  private constructor() {}

  static async createRedis(NODE_ENV: string) {
    if (!NODE_ENV) throw new Error("NODE_ENV is not defined");

    if (this.instance) return this.instance;

    if (Bun.env.NODE_ENV === "production") {
      const upstash = new UpstashRedis({
        url: Bun.env.REDIS_URL!,
        token: Bun.env.REDIS_TOKEN!,
      });
      if (!Bun.env.REDIS_PRODUCTION_TOKEN)
        throw new Error("REDIS_PRODUCTION_TOKEN is not defined");
      if (!Bun.env.REDIS_PRODUCTION_URL)
        throw new Error("REDIS_PRODUCTION_URL is not defined");

      this.instance = {
        sIsMember: async (k, m) => (await upstash.sismember(k, m)) === 1,
        sAdd: (k, m) => upstash.sadd(k, m),
        hSet: (k, v) => upstash.hset(k, v),
        hIncrBy: (k, f, i) => upstash.hincrby(k, f, i),
        del: (k) => upstash.del(...k),
        smembers: (k) => upstash.smembers(k),
        hgetall: (k) => upstash.hgetall(k),
      };
    } else {
      if (!Bun.env.REDIS_LOCAL) throw new Error("REDIS_LOCAL is not defined");
      const local = createClient({
        url: Bun.env.REDIS_LOCAL!,
      });
      local.on("error", (err) => {
        console.error("Redis error", err);
      });
      await local.connect();
      this.instance = {
        sIsMember: async (k, m) => (await local.sIsMember(k, m)) === 1,
        sAdd: (k, m) => local.sAdd(k, m),
        hSet: (k, v) => local.hSet(k, v),
        hIncrBy: (k, f, i) => local.hIncrBy(k, f, i),
        del: (k) => local.del(k),
        smembers: (k) => local.sMembers(k),
        hgetall: (k) => local.hGetAll(k),
      };
      return this.instance;
    }
  }
}

export const redis = await RedisData.createRedis(Bun.env.NODE_ENV);
