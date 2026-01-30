declare module "bun" {
  interface Env {
    NODE_ENV?: string;
    PORT?: string;
    DATABASE_URL?: string;
    TIDAL_CLIENT_ID?: string;
    TIDAL_CLIENT_SECRET?: string;
    TIDAL_REDIRECT_URI?: string;
    FRONTEND_URL?: string;
    REDIS_URL?: string;
    REDIS_TOKEN?: string;
    REDIS_LOCAL?: string;
  }
}
