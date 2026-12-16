import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, CirclePlay, FileCheck2, Headphones, LockKeyhole } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { BunnyVideoPlayer } from "@/components/bunny-video-player";
import { fallbackCourses, getCourseApps, getCourseFeatures, paymentAccount } from "@/lib/course-catalog";
import { formatCurrency } from "@/lib/format";
import { getPublicCourse } from "@/lib/data";

export const revalidate = 60;

export function generateStaticParams() {
  return fallbackCourses.map((course) => ({ slug: course.slug }));
}

export default async function CoursePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const result = await getPublicCourse(slug);
  if (!result) notFound();
  const { course, previewLessons } = result;
  const apps = getCourseApps(course.slug);
  const features = getCourseFeatures(course.slug);

  return (
    <main className="public-page">
      <SiteHeader />
      <section className="course-hero shell">
        <Link href="/#kursus" className="back-link"><ArrowLeft size={17} /> Semua kursus</Link>
        <div className="course-hero-grid">
          <div>
            <p className="eyebrow">Program {course.level}</p>
            <h1>{course.title}</h1>
            <p className="lead">{course.description}</p>
            <div className="app-row large">{apps.map((app) => <span key={app.name} className={app.color}><b>{app.mark}</b>{app.name}</span>)}</div>
          </div>
          <aside className="enroll-panel">
            <span>Investasi belajar</span>
            <strong>{formatCurrency(Number(course.price))}</strong>
            <ul>
              {features.map((feat) => (
                <li key={feat}><Check /> {feat}</li>
              ))}
            </ul>
            <Link href={`/register?kursus=${course.slug}`} className="button button-accent">Daftar sekarang <ArrowRight size={18} /></Link>
            <small>Transfer ke {paymentAccount.bank} {paymentAccount.number} a.n. {paymentAccount.holder}. Diverifikasi admin via WhatsApp.</small>
          </aside>
        </div>
      </section>

      <section className="section course-detail-band">
        <div className="shell detail-grid">
          <article>
            <CirclePlay />
            {previewLessons.some((lesson) => Boolean(lesson.video_url)) ? (
              <>
                <h2>Coba materi pertama gratis</h2>
                <p>Kenali gaya belajar dan kualitas panduan sebelum mendaftar.</p>
                {previewLessons.filter((lesson) => Boolean(lesson.video_url)).map((lesson) => (
                  <div className="preview-lesson" key={lesson.id}>
                    <span>{lesson.application}</span>
                    <strong>{lesson.title}</strong>
                    <BunnyVideoPlayer url={lesson.video_url} title={lesson.title} emptyMessage="" uid="preview" watermarkText="Preview · LPKP Mentari" />
                  </div>
                ))}
              </>
            ) : (
              <>
                <h2>Bimbingan langsung &amp; ujian resmi</h2>
                <p>Pembelajaran dilaksanakan secara terarah bersama pengajar melalui bimbingan intensif, WhatsApp, dan bantuan remote AnyDesk. Seluruh pengumpulan ujian praktik, evaluasi pengajar, hingga penerbitan sertifikat digital dikelola langsung melalui portal ini.</p>
              </>
            )}
          </article>
          <div className="feature-stack">
            <div><FileCheck2 /><span><strong>Ujian berbasis file proyek</strong><small>DOCX, XLSX, PPTX, PDF, ZIP, gambar/desain hingga 20 MB</small></span></div>
            <div><Headphones /><span><strong>Dibimbing pengajar</strong><small>Bimbingan intensif, WhatsApp, dan bantuan remote AnyDesk</small></span></div>
            <div><LockKeyhole /><span><strong>Sertifikat resmi terverifikasi</strong><small>Terbit otomatis setelah seluruh ujian praktik berstatus Lulus</small></span></div>
          </div>
        </div>
      </section>
    </main>
  );
}
