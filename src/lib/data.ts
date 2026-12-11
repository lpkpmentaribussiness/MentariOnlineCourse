import { createClient as createAnonClient } from "@supabase/supabase-js";
import { fallbackCourses } from "@/lib/course-catalog";
import type { Database } from "@/lib/database.types";

function createPublicClient() {
  return createAnonClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}

export async function getPublicCourses() {
  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("courses")
      .select("id, slug, title, short_description, description, price, level, status")
      .eq("status", "active")
      .order("price");

    if (error || !data) return [...fallbackCourses];

    const dbSlugs = new Set(data.map((c) => c.slug));
    const extraCourses = fallbackCourses.filter((c) => !dbSlugs.has(c.slug));
    return [...data, ...extraCourses];
  } catch {
    return [...fallbackCourses];
  }
}

export async function getPublicCourse(slug: string) {
  const fallback = fallbackCourses.find((course) => course.slug === slug) ?? null;
  try {
    const supabase = createPublicClient();
    const { data } = await supabase
      .from("courses")
      .select("id, slug, title, short_description, description, price, level, status")
      .eq("slug", slug)
      .eq("status", "active")
      .maybeSingle();

    const course = data ?? fallback;
    if (!course) return null;

    const { data: previewLessons } = await supabase
      .from("lessons")
      .select("id, application, title, description, video_url, position")
      .eq("course_id", course.id)
      .eq("is_preview", true)
      .order("position");

    return { course, previewLessons: previewLessons ?? [] };
  } catch {
    return fallback ? { course: fallback, previewLessons: [] } : null;
  }
}
