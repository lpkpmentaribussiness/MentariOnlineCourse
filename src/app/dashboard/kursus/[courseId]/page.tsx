import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2, CirclePlay, FileUp, LockKeyhole, Pencil } from "lucide-react";
import { StatusPill } from "@/components/status-pill";
import { requireProfile } from "@/lib/auth";
import { getCourseApps } from "@/lib/course-catalog";
import { createClient } from "@/lib/supabase/server";

export default async function StudentCoursePage({ params }: { params: Promise<{ courseId: string }> }) {
  const profile = await requireProfile(["participant", "admin", "instructor"]);
  const isStaff = profile.role === "admin" || profile.role === "instructor";
  const { courseId } = await params;
  const supabase = await createClient();

  let course: { title: string; slug: string; description: string; level: string } | null = null;
  let enrollmentId: string | null = null;

  if (isStaff) {
    const { data: staffCourse } = await supabase
      .from("courses")
      .select("title, slug, description, level")
      .eq("id", courseId)
      .maybeSingle();
    course = staffCourse ?? null;
  } else {
    const { data: enrollment } = await supabase
      .from("enrollments")
      .select("id, status, courses(title, slug, description, level)")
      .eq("user_id", profile.id)
      .eq("course_id", courseId)
      .eq("status", "active")
      .maybeSingle();

    if (!enrollment) {
      return (
        <div className="empty-state">
          <LockKeyhole />
          <h2>Akses belum aktif</h2>
          <p>Hubungi admin melalui WhatsApp jika Anda sudah mengirim bukti pembayaran.</p>
          <Link className="button button-dark" href="/dashboard">Kembali</Link>
        </div>
      );
    }

    enrollmentId = enrollment.id;
    course = Array.isArray(enrollment.courses) ? enrollment.courses[0] ?? null : enrollment.courses;
  }

  if (!course) {
    return (
      <div className="empty-state">
        <LockKeyhole />
        <h2>Kursus tidak ditemukan</h2>
        <Link className="button button-dark" href={isStaff ? "/dashboard/admin/kursus" : "/dashboard"}>Kembali</Link>
      </div>
    );
  }

  const [{ data: lessons }, { data: submissions }] = await Promise.all([
    supabase.from("lessons").select("id, application, title, description, position, is_exam, video_url").eq("course_id", courseId).order("position"),
    enrollmentId
      ? supabase.from("submissions").select("lesson_id, status").eq("enrollment_id", enrollmentId)
      : Promise.resolve({ data: [] as { lesson_id: string; status: string }[] }),
  ]);

  const byLesson = new Map((submissions ?? []).map((submission) => [submission.lesson_id, submission]));
  const lessonRows = lessons ?? [];
  const hasAnyVideo = lessonRows.some((lesson) => Boolean(lesson.video_url));
  const catalogApps = course.slug ? getCourseApps(course.slug) : [];

  const appNamesOrdered = Array.from(
    new Set([
      ...catalogApps.map((app) => app.name).filter((name) => lessonRows.some((lesson) => lesson.application === name)),
      ...lessonRows.map((lesson) => lesson.application),
    ])
  );

  return (
    <div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", alignItems: "center", justifyContent: "space-between" }}>
        <Link href={isStaff ? "/dashboard/admin/kursus" : "/dashboard"} className="back-link">
          <ArrowLeft size={17} /> {isStaff ? "Kembali ke kelola kursus" : "Dashboard"}
        </Link>
        {isStaff && (
          <Link href={`/dashboard/admin/kursus/${courseId}`} className="button button-outline">
            <Pencil size={15} /> Edit program
          </Link>
        )}
      </div>
      <header className="dashboard-heading">
        <p className="eyebrow">
          Program · {course.level}
          {isStaff ? " · Mode Preview Admin/Pengajar" : ""}
        </p>
        <h1>{course.title}</h1>
        <p>{course.description}</p>
        {!hasAnyVideo && (
          <div className="alert alert-success">
            Pembelajaran materi berlangsung bersama pengajar (bimbingan langsung / WhatsApp / AnyDesk). Buka daftar <strong>Ujian praktik</strong> di bawah ini untuk mengunggah hasil kerja Anda hingga seluruh ujian berstatus <strong>Lulus</strong>.
          </div>
        )}
      </header>
      {appNamesOrdered.length ? (
        <div className="lesson-groups">
          {appNamesOrdered.map((application) => {
            const groupLessons = lessonRows.filter((lesson) => lesson.application === application);
            const examCount = groupLessons.filter((lesson) => lesson.is_exam).length;
            const materialCount = groupLessons.length - examCount;
            const appMeta = catalogApps.find((item) => item.name === application);
            const badgeClass = appMeta?.color ?? "office-word";
            const badgeMark = appMeta?.mark ?? application.slice(0, 2).toUpperCase();
            const summaryText = materialCount > 0
              ? `${materialCount} materi dan ${examCount} ujian praktik`
              : `${examCount} ujian praktik`;

            return (
              <section key={application}>
                <div className="lesson-group-head">
                  <span className={badgeClass}>{badgeMark}</span>
                  <div>
                    <h2>{application}</h2>
                    <p>{summaryText}</p>
                  </div>
                </div>
                <div className="lesson-list">
                  {groupLessons.map((lesson) => {
                    const submission = byLesson.get(lesson.id);
                    return (
                      <Link href={`/dashboard/materi/${lesson.id}`} key={lesson.id}>
                        <span className="lesson-icon">
                          {submission?.status === "passed" ? <CheckCircle2 /> : lesson.is_exam ? <FileUp /> : <CirclePlay />}
                        </span>
                        <span className="lesson-title">
                          <small>{lesson.is_exam ? "Ujian praktik" : `Materi ${lesson.position}`}</small>
                          <strong>{lesson.title}</strong>
                        </span>
                        {lesson.is_exam && !isStaff ? <StatusPill status={submission?.status} /> : <ArrowRight size={18} />}
                      </Link>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <div className="empty-state">
          <FileUp />
          <h2>Sesi ujian sedang disiapkan</h2>
          <p>Hubungi admin atau pengajar jika daftar ujian belum tampil pada program ini.</p>
        </div>
      )}
    </div>
  );
}
