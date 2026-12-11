import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

type OAuthTx = {
  state: string;
  nonce: string;
  kursus?: string;
  redirectUri: string;
};

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const cookieStore = await cookies();
  const txRaw = cookieStore.get("google_oauth_tx")?.value;

  const failRedirect = (message: string) => {
    const res = NextResponse.redirect(new URL(`/login?pesan=${encodeURIComponent(message)}`, url.origin));
    res.cookies.delete({ name: "google_oauth_tx", path: "/auth/google/callback" });
    return res;
  };

  if (!code || !state || !txRaw) {
    return failRedirect("Autentikasi Google dibatalkan atau sesi login kedaluwarsa.");
  }

  let tx: OAuthTx;
  try {
    tx = JSON.parse(txRaw) as OAuthTx;
  } catch {
    return failRedirect("Sesi autentikasi Google tidak valid.");
  }

  if (tx.state !== state) {
    return failRedirect("Validasi keamanan Google Login gagal. Silakan coba lagi.");
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    return failRedirect("Konfigurasi Google Login di server belum lengkap.");
  }

  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: tx.redirectUri,
      grant_type: "authorization_code",
    }),
  });

  if (!tokenRes.ok) {
    return failRedirect("Gagal menukar kode autentikasi Google.");
  }

  const tokenData = (await tokenRes.json()) as { id_token?: string };
  if (!tokenData.id_token) {
    return failRedirect("Token identitas Google tidak diterima.");
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithIdToken({
    provider: "google",
    token: tokenData.id_token,
    nonce: tx.nonce,
  });

  if (error || !data.user) {
    return failRedirect("Gagal masuk ke akun menggunakan Google.");
  }

  const kursusSlug = (tx.kursus ?? "").trim();
  const targetUrl = new URL("/dashboard", url.origin);

  if (kursusSlug) {
    const { data: selectedCourse } = await supabase
      .from("courses")
      .select("id, title, price")
      .eq("slug", kursusSlug)
      .eq("status", "active")
      .maybeSingle();

    if (selectedCourse) {
      const { data: existing } = await supabase
        .from("enrollments")
        .select("id")
        .eq("user_id", data.user.id)
        .eq("course_id", selectedCourse.id)
        .maybeSingle();

      if (!existing) {
        const { error: enrollError } = await supabase
          .from("enrollments")
          .insert({ user_id: data.user.id, course_id: selectedCourse.id, status: "pending" });
        if (!enrollError) {
          await supabase.from("payments").insert({
            user_id: data.user.id,
            course_id: selectedCourse.id,
            amount: selectedCourse.price ?? 0,
            status: "pending",
          });
          targetUrl.searchParams.set(
            "pesan",
            `Berhasil masuk dengan Google dan permintaan akses ${selectedCourse.title} telah tercatat. Kirim bukti transfer via WhatsApp.`,
          );
        }
      } else {
        targetUrl.searchParams.set("kursus", kursusSlug);
      }
    }
  }

  const res = NextResponse.redirect(targetUrl);
  res.cookies.delete({ name: "google_oauth_tx", path: "/auth/google/callback" });
  return res;
}
