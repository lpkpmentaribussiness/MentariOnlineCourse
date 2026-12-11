import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type UserRole = "admin" | "instructor" | "participant";

export const getCurrentProfile = cache(async () => {
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;
  if (!userId) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, full_name, phone, role, is_active")
    .eq("id", userId)
    .single();

  if (!profile) return null;
  const email = typeof claimsData.claims.email === "string" ? claimsData.claims.email : "";
  return { ...profile, email } as typeof profile & { email: string };
});

export async function requireProfile(roles?: UserRole[]) {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login?pesan=Silakan masuk untuk melanjutkan");
  if (!profile.is_active) redirect("/login?pesan=Akun Anda sedang dinonaktifkan");
  if (roles && !roles.includes(profile.role as UserRole)) redirect("/dashboard");
  return profile;
}
