import crypto from "crypto";
export const generateCodeVerifier = () => {
  return crypto.randomBytes(64).toString("base64url");
};

export const generateCodeChallenge = (codeVerifier: string) => {
  return crypto.createHash("sha256").update(codeVerifier).digest("base64url");
};

export const generateState = () => {
  return crypto.randomBytes(16).toString("hex");
};
