import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const kursusSlug = url.searchParams.get("kursus")?.trim() ?? "";

  if (!code) {
    return NextResponse.redirect(
      new URL(`/login?pesan=${encodeURIComponent("Autentikasi Google dibatalkan atau kode tidak ditemukan.")}`, url.origin),
    );
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);

  if (error || !data.user) {
    return NextResponse.redirect(
      new URL(`/login?pesan=${encodeURIComponent("Gagal masuk dengan Google. Silakan coba lagi.")}`, url.origin),
    );
  }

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
          await supabase
            .from("payments")
            .insert({
              user_id: data.user.id,
              course_id: selectedCourse.id,
              amount: selectedCourse.price ?? 0,
              status: "pending",
            });
          const target = new URL("/dashboard", url.origin);
          target.searchParams.set(
            "pesan",
            `Berhasil masuk dengan Google dan permintaan akses ${selectedCourse.title} telah tercatat. Kirim bukti transfer via WhatsApp.`,
          );
          return NextResponse.redirect(target);
        }
      }
    }
  }

  const dashboardUrl = new URL("/dashboard", url.origin);
  if (kursusSlug) dashboardUrl.searchParams.set("kursus", kursusSlug);
  return NextResponse.redirect(dashboardUrl);
}
