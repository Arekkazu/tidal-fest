import {
  generateCodeChallenge,
  generateCodeVerifier,
  generateState,
} from "../../config/crypto.helper.js";

export interface PkceEntry {
  codeVerifier: string;
  createdAt: number;
}

export class PkceStore {
  private store = new Map<string, PkceEntry>();

  create(): { state: string; codeChallenge: string } {
    const state = generateState();
    const codeVerifier = generateCodeVerifier();
    const codeChallenge = generateCodeChallenge(codeVerifier);

    this.store.set(state, {
      codeVerifier,
      createdAt: Date.now(),
    });

    return { state, codeChallenge };
  }

  consume(state: string): PkceEntry | undefined {
    return this.store.get(state);
  }

  deletePkce(state: string): boolean {
    return this.store.delete(state);
  }
  clean(ttlMs = 300_000) {
    const now = Date.now();
    for (const [state, entry] of this.store) {
      if (now - entry.createdAt > ttlMs) {
        this.store.delete(state);
      }
    }
  }
}
