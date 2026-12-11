-- Migration: Enable all 7 courses (dynamic lesson applications, expanded submission file types, and default practical exams for the 5 new courses)

-- 1. Relax lessons.application constraint from Office-only to any non-empty module/app name
alter table public.lessons
  drop constraint if exists lessons_application_check;

alter table public.lessons
  add constraint lessons_application_check
  check (char_length(trim(application)) >= 2);

-- 2. Expand allowed_mime_types on submissions bucket to support design, web, accounting, and networking files
update storage.buckets
set
  file_size_limit = 20971520,
  allowed_mime_types = array[
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'application/pdf',
    'application/zip',
    'application/x-zip-compressed',
    'application/vnd.rar',
    'application/x-rar-compressed',
    'image/png',
    'image/jpeg',
    'image/webp',
    'text/html',
    'text/css',
    'text/javascript',
    'application/javascript',
    'text/plain',
    'application/octet-stream'
  ]
where id = 'submissions';

-- 3. Seed default practical exams (is_exam = true) for the 5 new courses so participants can submit exams and earn certificates
with new_course_exams(slug, application, position, title, description, instructions) as (
  values
    -- Paket Photoshop dan Corel Draw
    ('photoshop-coreldraw', 'Photoshop', 1, 'Ujian Praktik 1 - Adobe Photoshop',
      'Ujian praktik manipulasi foto, retouching, dan pembuatan visual promosi menggunakan Adobe Photoshop.',
      'Kerjakan proyek desain sesuai arahan pengajar, lalu upload hasil akhir dalam format PDF, PNG, JPG, PSD, atau ZIP maksimal 20 MB.'),
    ('photoshop-coreldraw', 'CorelDraw', 2, 'Ujian Praktik 2 - CorelDraw',
      'Ujian praktik perancangan logo, layout grafis vektor, dan media cetak menggunakan CorelDraw.',
      'Kerjakan desain vektor sesuai ketentuan pengajar, lalu upload hasil akhir dalam format PDF, PNG, JPG, CDR, atau ZIP maksimal 20 MB.'),

    -- Paket RPL / Web Desain Dasar
    ('rpl-web-desain-dasar', 'HTML5', 1, 'Ujian Praktik 1 - Struktur Halaman HTML5',
      'Ujian praktik penyusunan struktur halaman web semantik menggunakan HTML5.',
      'Kumpulkan folder proyek HTML Anda dalam format ZIP atau file HTML/PDF dokumentasi maksimal 20 MB.'),
    ('rpl-web-desain-dasar', 'CSS3', 2, 'Ujian Praktik 2 - Layout & Styling Responsif CSS3',
      'Ujian praktik penataan tampilan web responsif menggunakan Flexbox/Grid dan CSS3.',
      'Kumpulkan proyek website responsif Anda dalam format ZIP (HTML + CSS) atau PDF dokumentasi maksimal 20 MB.'),
    ('rpl-web-desain-dasar', 'JavaScript', 3, 'Ujian Praktik 3 - Interaktivitas Dasar JavaScript',
      'Ujian praktik manipulasi DOM dan logika interaktif dasar menggunakan JavaScript.',
      'Kumpulkan proyek web interaktif Anda dalam format ZIP atau file sumber maksimal 20 MB.'),

    -- Paket RPL / Web Desain Terampil
    ('rpl-web-desain-terampil', 'HTML/CSS', 1, 'Ujian Praktik 1 - Antarmuka Web Modern',
      'Ujian praktik perancangan komponen UI modern dan responsif berstandar produksi.',
      'Kumpulkan source code proyek dalam format ZIP beserta tangkapan layar/PDF dokumentasi maksimal 20 MB.'),
    ('rpl-web-desain-terampil', 'JavaScript', 2, 'Ujian Praktik 2 - Logika Aplikasi & Integrasi Data',
      'Ujian praktik pengolahan data dinamis, validasi form, dan integrasi API.',
      'Kumpulkan source code proyek dalam format ZIP maksimal 20 MB.'),
    ('rpl-web-desain-terampil', 'Web App', 3, 'Ujian Praktik 3 - Proyek Akhir Web Siap Publikasi',
      'Ujian akhir pembuatan aplikasi web terpadu siap publikasi sebagai portofolio.',
      'Kumpulkan arsip proyek ZIP dan dokumen ringkasan (PDF/DOCX) yang memuat tautan demo jika tersedia, maksimal 20 MB.'),

    -- Paket Komputer Akuntansi (MYOB / Accurate)
    ('komputer-akuntansi', 'MYOB', 1, 'Ujian Praktik 1 - Siklus Akuntansi MYOB',
      'Ujian praktik pencatatan transaksi, jurnal penyesuaian, hingga laporan keuangan menggunakan MYOB.',
      'Upload laporan keuangan hasil export (PDF/XLSX) atau arsip proyek ZIP maksimal 20 MB.'),
    ('komputer-akuntansi', 'Accurate', 2, 'Ujian Praktik 2 - Pembukuan & Laporan Accurate',
      'Ujian praktik pengelolaan pembukuan perusahaan dagang/jasa dan pelaporan neraca & laba rugi di Accurate.',
      'Upload laporan keuangan hasil export (PDF/XLSX) atau arsip proyek ZIP maksimal 20 MB.'),

    -- Paket TKJ / Teknik Komputer Jaringan
    ('tkj-teknik-komputer-jaringan', 'Hardware', 1, 'Ujian Praktik 1 - Perakitan PC & Instalasi OS',
      'Ujian praktik diagnosa perangkat keras, perakitan PC, instalasi sistem operasi, dan driver.',
      'Upload laporan dokumentasi praktik (PDF/DOCX/ZIP berisi foto tahapan pengerjaan) maksimal 20 MB.'),
    ('tkj-teknik-komputer-jaringan', 'LAN/WLAN', 2, 'Ujian Praktik 2 - Topologi & Instalasi Jaringan LAN/WLAN',
      'Ujian praktik pengkabelan UTP, pengalamatan IP, dan pengujian konektivitas jaringan lokal.',
      'Upload dokumentasi topologi/pengujian (PDF/DOCX/PNG/PKT/ZIP) maksimal 20 MB.'),
    ('tkj-teknik-komputer-jaringan', 'MikroTik', 3, 'Ujian Praktik 3 - Konfigurasi Router MikroTik',
      'Ujian praktik konfigurasi dasar router MikroTik, DHCP, NAT/firewall, dan manajemen bandwidth.',
      'Upload file export konfigurasi (.rsc) atau laporan screenshot konfigurasi (PDF/DOCX/ZIP) maksimal 20 MB.')
)
insert into public.lessons (
  course_id, application, title, description, instructions, position, is_exam, is_preview
)
select
  c.id,
  e.application,
  e.title,
  e.description,
  e.instructions,
  e.position,
  true,
  false
from new_course_exams e
join public.courses c on c.slug = e.slug
on conflict (course_id, position) do nothing;
