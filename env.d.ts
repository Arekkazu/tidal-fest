declare module "bun" {
  interface Env {
    TIDAL_CLIENT_ID: string;
    TIDAL_CLIENT_SECRET: string;
    PORT: number;
    acces_token: string;
    NODE_ENV: string;
  }
}
