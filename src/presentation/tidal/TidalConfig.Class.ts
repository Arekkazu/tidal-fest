import type { PkceMethod, TidalScope } from "./tidal.type.js";
export interface Config {
  clientID: string;
  clientSecret: string;
  redirectUri: string;
  authEndPoint: string;
  tokenEndPoint: string;
  scopes: TidalScope[] | [];
  pkceMethod: PkceMethod;
  requestTimeOut: number;
  port: number;
}
export class TidalConfig {
  readonly clientID: string;
  readonly clientSecret: string;
  readonly redirectUri: string;
  readonly authEndPoint: string;
  readonly tokenEndPoint: string;
  readonly scopes: TidalScope[];
  readonly pkceMethod: PkceMethod;
  readonly requestTimeOut: number;
  readonly port: number;
  constructor(config: Config) {
    const {
      clientID,
      clientSecret,
      redirectUri,
      authEndPoint,
      tokenEndPoint,
      scopes,
      pkceMethod,
      requestTimeOut,
      port,
    } = config;

    this.clientID = clientID;
    this.clientSecret = clientSecret;
    this.redirectUri = redirectUri;
    this.authEndPoint = authEndPoint;
    this.tokenEndPoint = tokenEndPoint;
    this.scopes = scopes;
    this.pkceMethod = pkceMethod;
    this.requestTimeOut = requestTimeOut;
    this.port = port;
  }

  getClientID() {
    return this.clientID;
  }
  getClientSecret() {
    return this.clientSecret;
  }
  getPkceMethod() {
    return this.pkceMethod;
  }
  getScopes() {
    return this.scopes.join(" ");
  }
  getRequestTimeOut() {
    return this.requestTimeOut;
  }
  getEndpoint() {
    return this.authEndPoint;
  }
  getRedirectUri() {
    return this.redirectUri;
  }
  getAuthEndPoint() {
    return this.authEndPoint;
  }
  getTokenEndPoint() {
    return this.tokenEndPoint;
  }
}
