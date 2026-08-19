import { SignJWT, jwtVerify } from "jose";

// Edge-runtime-safe (Web Crypto only, no Node built-ins) so this module can
// be imported from both middleware.ts and regular server code.

export const SESSION_COOKIE = "study_session";
const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 30; // 30 days
export const SESSION_COOKIE_MAX_AGE = SESSION_DURATION_SECONDS;

function getSecretKey() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error(
      "SESSION_SECRET is not set (or too short). Set it in your .env file."
    );
  }
  return new TextEncoder().encode(secret);
}

export async function createSessionToken(): Promise<string> {
  return new SignJWT({ authenticated: true })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(getSecretKey());
}

export async function verifySessionToken(token: string): Promise<boolean> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    return payload.authenticated === true;
  } catch {
    return false;
  }
}
