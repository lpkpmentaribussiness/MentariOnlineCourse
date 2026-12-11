"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const schema = z.object({
  fullName: z.string().trim().min(3),
  phone: z.string().trim().min(9),
  email: z.email(),
  password: z.string().min(8),
  kursus: z.string().trim().optional(),
});

async function resolveSiteUrl() {
  const headerList = await headers();
  const origin = headerList.get("origin");
  if (origin && /^https?:\/\//.test(origin)) return origin.replace(/\/$/, "");
  const forwardedHost = headerList.get("x-forwarded-host") ?? headerList.get("host");
  const forwardedProto = headerList.get("x-forwarded-proto") ?? (forwardedHost?.includes("localhost") ? "http" : "https");
  if (forwardedHost) return `${forwardedProto}://${forwardedHost}`;
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
}

export async function register(formData: FormData) {
  const kursusSlug = String(formData.get("kursus") ?? "").trim();
  const parsed = schema.safeParse({
    fullName: formData.get("fullName"),
    phone: formData.get("phone"),
    email: formData.get("email"),
    password: formData.get("password"),
    kursus: kursusSlug || undefined,
  });
  const backParams = new URLSearchParams();
  if (kursusSlug) backParams.set("kursus", kursusSlug);
  if (!parsed.success) {
    backParams.set("pesan", "Periksa kembali data. Kata sandi minimal 8 karakter.");
    redirect(`/register?${backParams.toString()}`);
  }

  const siteUrl = await resolveSiteUrl();
  const nextPath = parsed.data.kursus ? `/dashboard?kursus=${encodeURIComponent(parsed.data.kursus)}` : "/dashboard";
  const confirmUrl = `${siteUrl}/auth/confirm?next=${encodeURIComponent(nextPath)}`;

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { full_name: parsed.data.fullName, phone: parsed.data.phone },
      emailRedirectTo: confirmUrl,
    },
  });

  if (error) {
    backParams.set("pesan", error.message);
    redirect(`/register?${backParams.toString()}`);
  }

  if (data.session && data.user) {
    if (parsed.data.kursus) {
      const { data: selectedCourse } = await supabase
        .from("courses")
        .select("id, title, price")
        .eq("slug", parsed.data.kursus)
        .eq("status", "active")
        .maybeSingle();

      if (selectedCourse) {
        const { error: enrollError } = await supabase
          .from("enrollments")
          .insert({ user_id: data.user.id, course_id: selectedCourse.id, status: "pending" });
        if (!enrollError) {
          await supabase
            .from("payments")
            .insert({ user_id: data.user.id, course_id: selectedCourse.id, amount: selectedCourse.price ?? 0, status: "pending" });
          redirect(`/dashboard?pesan=${encodeURIComponent(`Akun berhasil dibuat dan permintaan akses ${selectedCourse.title} telah tercatat. Kirim bukti transfer melalui WhatsApp.`)}`);
        }
      }
    }
    redirect(`/dashboard?pesan=${encodeURIComponent("Akun berhasil dibuat. Pilih paket kursus lalu ajukan akses.")}`);
  }

  redirect(`/login?pesan=${encodeURIComponent("Akun dibuat. Periksa email untuk konfirmasi, lalu masuk.")}`);
}
