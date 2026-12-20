import { createRemoteJWKSet, jwtVerify, type JWTVerifyGetKey } from "jose";

export const googleIssuers = ["https://accounts.google.com", "accounts.google.com"];
const keys = createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"), {timeoutDuration:5000});

export async function verifyGoogleOwner(token:string, id:string, email:string, nonce:string, key:JWTVerifyGetKey = keys) {
  const {payload} = await jwtVerify(token,key,{issuer:googleIssuers,audience:id,algorithms:["RS256"],requiredClaims:["exp","iat","sub","nonce","email","email_verified"]});
  const audience=payload.aud;
  if ((Array.isArray(audience) && audience.length !== 1) || (payload.azp !== undefined && payload.azp !== id) ||
      payload.nonce !== nonce || payload.email_verified !== true || payload.email !== email ||
      typeof payload.sub !== "string" || !payload.sub) throw new Error("Invalid owner identity");
}
