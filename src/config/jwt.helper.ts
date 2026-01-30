import { jwtDecode, JwtPayload } from "jwt-decode";

interface TidalTokenPayload extends JwtPayload {
  uid: string;
  cc: string;
}

export const decodeToken = (token: string): { uid: string; cc: string } => {
  // 2. Pasamos la interfaz como un genérico a jwtDecode
  const decodedToken = jwtDecode<TidalTokenPayload>(token);

  return {
    uid: decodedToken.uid || "",
    cc: decodedToken.cc || "",
  };
};
