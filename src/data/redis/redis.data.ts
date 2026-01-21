import { Redis } from "@upstash/redis";
import { Redis } from
export class RedisData {
  constructor() {}

  static createRedis(NODE_ENV: string) {
    let redisConfiguration;

    if (Bun.env.NODE_ENV == "PRODUCTION") {
      redisConfigurationProduction = new Redis({
        url: "https://loyal-racer-11296.upstash.io",
        token:
          "ASwgAAIncDFlYzRmOWNjYzg0YWU0YmIzYjY3ZWIxMjI2ZGJhZDZjYnAxMTEyOTY",
      });
    }
    redisConfiguration =
  }
}

export const redis: RedisData = new RedisData(redisConfigurationProduction);
