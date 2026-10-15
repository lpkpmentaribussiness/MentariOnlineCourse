import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  BookOpenCheck,
  Check,
  ClipboardCheck,
  Headphones,
  MonitorPlay,
  ShieldCheck,
  UploadCloud,
} from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { getCourseApps, getCourseDuration } from "@/lib/course-catalog";
import { formatCurrency } from "@/lib/format";
import { getPublicCourses } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const courses = await getPublicCourses();
  const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "6281370007002";

  return (
    <main>
      <section className="hero">
        <Image src="/images/hero-learning.png" alt="Peserta LPKP MENTARI belajar online melalui laptop" fill priority sizes="100vw" className="hero-image" />
        <div className="hero-shade" />
        <SiteHeader inverse />
        <div className="hero-content shell">
          <p className="eyebrow eyebrow-light">Kursus online resmi LPKP MENTARI</p>
          <h1>LPKP MENTARI<br />Online Course</h1>
          <p className="hero-lead">Pelatihan vokasi online berstandar kompetensi kerja. Belajar terarah, dibimbing pengajar, dan tuntaskan keahlian Anda dengan sertifikat resmi.</p>
          <div className="hero-actions">
            <Link className="button button-accent" href="#kursus">Lihat paket kursus <ArrowRight size={18} /></Link>
            <Link className="button button-ghost-light" href="/cek-sertifikat"><BadgeCheck size={18} /> Cek sertifikat</Link>
          </div>
          <div className="hero-proof" aria-label="Ringkasan program">
            <span><strong>7</strong> paket keahlian</span>
            <span><strong>100%</strong> kurikulum terapan</span>
            <span><strong>1:1</strong> bantuan remote</span>
          </div>
        </div>
      </section>

      <section className="trust-band">
        <div className="shell trust-grid">
          <div><ShieldCheck /><span><strong>Lembaga resmi</strong><small>Sertifikat dapat divalidasi publik</small></span></div>
          <div><MonitorPlay /><span><strong>Belajar fleksibel</strong><small>Akses materi terarah dari mana saja</small></span></div>
          <div><ClipboardCheck /><span><strong>Dinilai pengajar</strong><small>Tugas menerima status dan catatan</small></span></div>
          <div><Headphones /><span><strong>Bimbingan manusia</strong><small>Bantuan WhatsApp dan AnyDesk</small></span></div>
        </div>
      </section>

      <section className="section shell" id="kursus">
        <div className="section-heading split-heading">
          <div>
            <p className="eyebrow">Pilihan Program Pelatihan</p>
            <h2>Katalog Kursus Online Bersertifikat.</h2>
          </div>
          <p>Mulai dari aplikasi perkantoran, desain grafis, rekayasa perangkat lunak / web, hingga komputer akuntansi. Setiap program dirancang aplikatif untuk kebutuhan kerja dan wirausaha.</p>
        </div>
        <div className="course-list">
          {courses.map((course, index) => {
            const apps = getCourseApps(course.slug);
            const duration = getCourseDuration(course.slug);
            return (
              <article className="course-card" key={course.slug}>
                <div className="course-index">0{index + 1}</div>
                <div className="course-main">
                  <span className="course-level">Program {course.level}</span>
                  <h3>{course.title}</h3>
                  <p>{course.short_description}</p>
                  <div className="app-row">
                    {apps.map((app) => (
                      <span key={app.name} className={app.color}>
                        <b>{app.mark}</b>{app.name}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="course-meta">
                  <span>{duration}</span>
                  <strong>{formatCurrency(Number(course.price))}</strong>
                  <Link href={`/kursus/${course.slug}`} className="button button-dark">Detail kursus <ArrowRight size={17} /></Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="section process-section" id="cara-belajar">
        <div className="shell">
          <div className="section-heading">
            <p className="eyebrow eyebrow-light">Cara belajar</p>
            <h2>Dari pendaftaran hingga sertifikat.</h2>
          </div>
          <ol className="process-grid">
            {[
              [BookOpenCheck, "Daftar & aktivasi", "Buat akun, pilih kursus, lalu kirim bukti transfer melalui WhatsApp."],
              [MonitorPlay, "Belajar terarah", "Pelajari materi terstruktur dan praktikkan langsung di komputer Anda."],
              [UploadCloud, "Upload tugas / ujian", "Kirim file tugas praktik untuk dinilai dan dievaluasi pengajar."],
              [BadgeCheck, "Lulus & tersertifikasi", "Selesaikan seluruh modul, lalu admin menerbitkan sertifikat digital resmi."],
            ].map(([Icon, title, description], index) => {
              const StepIcon = Icon as typeof BookOpenCheck;
              return <li key={String(title)}><span className="step-number">0{index + 1}</span><StepIcon /><h3>{String(title)}</h3><p>{String(description)}</p></li>;
            })}
          </ol>
        </div>
      </section>

      <section className="section shell outcome-grid">
        <div className="outcome-copy">
          <p className="eyebrow">Belajar untuk hasil nyata</p>
          <h2>Keterampilan yang langsung dipakai.</h2>
          <p>Program dirancang untuk kebutuhan sekolah, kampus, pekerjaan, UMKM, dan industri kerja.</p>
          <ul className="check-list">
            <li><Check /> Dokumen kerja, spreadsheet, dan presentasi profesional</li>
            <li><Check /> Desain grafis CorelDraw &amp; editing Photoshop siap pakai</li>
            <li><Check /> Pemrograman antarmuka web modern &amp; responsif</li>
            <li><Check /> Pembukuan keuangan terkomputerisasi MYOB &amp; Accurate</li>
            <li><Check /> Teknisi komputer, perakitan hardware, dan routing jaringan</li>
          </ul>
        </div>
        <div className="certificate-preview">
          <div className="certificate-seal"><BadgeCheck /></div>
          <p>LPKP MENTARI</p>
          <h3>Sertifikat Kompetensi</h3>
          <span>Keahlian Komputer &amp; Vokasi</span>
          <div className="certificate-lines"><i /><i /><i /></div>
          <small>Nomor unik • Validasi publik • PDF digital</small>
        </div>
      </section>

      <section className="cta-band">
        <div className="shell cta-inner">
          <div><p className="eyebrow eyebrow-light">Pendaftaran dibuka</p><h2>Mulai langkah profesional Anda hari ini.</h2></div>
          <a className="button button-accent" href={`https://wa.me/${whatsapp}?text=${encodeURIComponent("Halo LPKP MENTARI, saya ingin mendaftar kursus online.")}`} target="_blank" rel="noreferrer">Daftar via WhatsApp <ArrowRight size={18} /></a>
        </div>
      </section>

      <footer className="site-footer">
        <div className="shell footer-grid">
          <div><strong>LPKP MENTARI</strong><p>Kursus online berbasis kompetensi untuk peserta di seluruh Indonesia.</p></div>
          <div>
            <span>Program Kursus</span>
            <Link href="/kursus/office-dasar">Office Dasar</Link>
            <Link href="/kursus/office-lanjutan">Office Lanjutan</Link>
            <Link href="/kursus/photoshop-coreldraw">Photoshop &amp; CorelDraw</Link>
            <Link href="/kursus/rpl-web-desain-dasar">Web Desain Dasar</Link>
            <Link href="/kursus/rpl-web-desain-terampil">Web Desain Terampil</Link>
            <Link href="/kursus/komputer-akuntansi">Komputer Akuntansi</Link>
            <Link href="/kursus/tkj-teknik-komputer-jaringan">TKJ &amp; Jaringan</Link>
          </div>
          <div><span>Akses</span><Link href="/login">Masuk peserta</Link><Link href="/cek-sertifikat">Cek sertifikat</Link></div>
          <div><span>Kontak</span><a href={`https://wa.me/${whatsapp}`}>WhatsApp LPKP MENTARI</a><p>lpkpmentari.id</p></div>
        </div>
      </footer>
    </main>
  );
}
