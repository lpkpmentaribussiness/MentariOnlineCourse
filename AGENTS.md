# LPKP MENTARI Online Course - Project Memory & Protocol

## 📌 Repository & Architecture

- **Remote:** `https://github.com/lpkpmentaribussiness/MentariOnlineCourse.git`
- **Active Branch:** `main`
- **Framework:** Next.js 16 (App Router) + React 19 + Tailwind CSS 4
- **Backend & Database:** Supabase PostgreSQL (`feynxjeopcmeolugbvkx`, region `ap-southeast-1` Singapore)
- **Video Delivery:** Bunny Stream / Tus.js
- **Certificate Engine:** `pdf-lib` (Server-side dynamic PDF generation)
- **Knowledge Graph:** `graphify-out/` (AST-indexed, auto-updated via git hook)

---

## 👥 Roles & Authorization (RBAC)

1. **`participant` (Siswa/Peserta):**
   - Mendaftar akun, memilih paket kursus (Office Dasar, Office Lanjutan, Photoshop & CorelDraw, Web Desain Dasar, Web Desain Terampil, Komputer Akuntansi MYOB/Accurate, TKJ / Teknik Komputer Jaringan).
   - Mengakses materi video & modul kursus yang telah di-enroll.
   - Mengunggah file tugas & ujian praktik sesuai silabus masing-masing kursus.
   - Mengunduh sertifikat digital kelulusan resmi.
2. **`instructor` (Instruktur/Pengajar):**
   - Meninjau dan menilai file tugas/ujian peserta di dashboard penilaian.
   - Memberikan feedback catatan evaluasi (status `approved` atau `rejected`).
   - Mengunggah/memperbarui video materi pembelajaran.
3. **`admin` (Administrator):**
   - Mengelola aktivasi pembayaran & verifikasi bukti transfer WhatsApp.
   - Mengelola data peserta, kursus, hak akses/role, dan penerbitan sertifikat resmi.

---

## 🗄️ Database Schema & Storage Buckets

- **Tables:** `profiles`, `courses`, `lessons`, `enrollments`, `submissions`, `certificates`
- **Storage Buckets:**
  - `materials`: Dokumen modul & file latihan starter.
  - `submissions`: File upload tugas & ujian praktik peserta.
  - `certificates`: File PDF sertifikat resmi yang diterbitkan.
- **Migrations:** Terpusat di `supabase/migrations/`.

---

## 🧭 Routing & Pages

- `/`: Landing page publik, kurikulum, harga paket, & trust band.
- `/kursus/[slug]`: Halaman silabus detail & preview materi video.
- `/dashboard`: Panel utama siswa, instruktur, atau admin (berdasarkan role profil).
- `/cek-sertifikat`: Portal verifikasi publik keaslian sertifikat digital.
- `/auth`, `/login`, `/register`: Autentikasi Supabase.

---

## 🔒 Permanent Constraints & Security Rules

1. **Strict RLS:** Seluruh query ke tabel database wajib tunduk pada Row Level Security (RLS) di Supabase.
2. **Secrets Protection:** Jangan pernah mengekspos `BUNNY_STREAM_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, atau token server-side ke client (`NEXT_PUBLIC_`).
3. **WhatsApp Integration:** Nomor resmi CS/Aktivasi pembayaran: `0813-7000-7002` (`6281370007002`).
4. **Dual-Engine Protocol:**
   - Gunakan `graphify query "<tanya>"` untuk navigasi kode AST.
   - Auto-sync git hook aktif via `.git/hooks/post-commit`.

---

## 🛠️ Commands & Scripts

```bash
npm run dev    # Menjalankan Next.js dev server (dengan dotenvx .env.local)
npm run build  # Production build
npm run lint   # ESLint code checks
```
