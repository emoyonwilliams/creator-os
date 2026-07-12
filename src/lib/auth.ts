import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const JWT_SECRET = process.env.JWT_SECRET || process.env.GOOGLE_CLIENT_SECRET || "default-fallback-secret-for-jwt-signing";
const key = new TextEncoder().encode(JWT_SECRET);

export async function signSessionToken(payload: { email: string; walletAddress: string; displayName: string }) {
  if (process.env.NODE_ENV === "production" && (!process.env.JWT_SECRET || JWT_SECRET === "default-fallback-secret-for-jwt-signing")) {
    throw new Error("Secure JWT_SECRET environment variable is required in production mode");
  }
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(key);
}

export async function verifySessionToken(token: string) {
  if (process.env.NODE_ENV === "production" && (!process.env.JWT_SECRET || JWT_SECRET === "default-fallback-secret-for-jwt-signing")) {
    throw new Error("Secure JWT_SECRET environment variable is required in production mode");
  }
  try {
    const { payload } = await jwtVerify(token, key);
    return payload as { email: string; walletAddress: string; displayName: string };
  } catch (e) {
    return null;
  }
}

export async function getCurrentUser() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("creator_os_session")?.value;
    if (!token) return null;
    return await verifySessionToken(token);
  } catch (e) {
    console.error("Error reading session token:", e);
    return null;
  }
}
