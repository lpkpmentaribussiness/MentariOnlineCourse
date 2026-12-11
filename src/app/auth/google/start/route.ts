import crypto from "node:crypto";
import { NextResponse } from "next/server";

function resolveSiteUrl(request: Request) {
  const url = new URL(request.url);
  const forwardedHost = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const forwardedProto = request.headers.get("x-forwarded-proto") ?? (forwardedHost?.includes("localhost") ? "http" : "https");
  if (forwardedHost) return `${forwardedProto}://${forwardedHost}`;
  return url.origin;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const kursus = url.searchParams.get("kursus")?.trim() ?? "";
  const clientId = process.env.GOOGLE_CLIENT_ID;

  if (!clientId) {
    return NextResponse.redirect(
      new URL(`/login?pesan=${encodeURIComponent("Konfigurasi Google Login belum lengkap.")}`, url.origin),
    );
  }

  const siteUrl = resolveSiteUrl(request);
  const redirectUri = `${siteUrl}/auth/google/callback`;
  const state = crypto.randomUUID();
  const rawNonce = crypto.randomBytes(16).toString("hex");
  const hashedNonce = crypto.createHash("sha256").update(rawNonce).digest("hex");

  const googleAuthUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  googleAuthUrl.searchParams.set("client_id", clientId);
  googleAuthUrl.searchParams.set("redirect_uri", redirectUri);
  googleAuthUrl.searchParams.set("response_type", "code");
  googleAuthUrl.searchParams.set("scope", "openid email profile");
  googleAuthUrl.searchParams.set("state", state);
  googleAuthUrl.searchParams.set("nonce", hashedNonce);
  googleAuthUrl.searchParams.set("prompt", "select_account");

  const response = NextResponse.redirect(googleAuthUrl);
  response.cookies.set(
    "google_oauth_tx",
    JSON.stringify({ state, nonce: rawNonce, kursus, redirectUri }),
    {
      httpOnly: true,
      sameSite: "lax",
      secure: siteUrl.startsWith("https://"),
      path: "/auth/google/callback",
      maxAge: 600,
    },
  );
  return response;
}
