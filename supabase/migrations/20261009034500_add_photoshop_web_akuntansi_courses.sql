-- Migration: Tambah 4 Paket Pelatihan Online Baru (Photoshop & CorelDraw, Web Desain Dasar & Terampil, Komputer Akuntansi)

insert into public.courses (slug, title, short_description, description, price, level, status)
values
  (
    'photoshop-coreldraw',
    'Paket Photoshop dan Corel Draw',
    'Kuasai desain grafis, editing foto, dan pembuatan vektor kreatif untuk kebutuhan profesional & wirausaha.',
    'Pelajari software desain grafis terpopuler CorelDraw dan Adobe Photoshop dengan 24 pertemuan intensif @ 2 jam (120 menit). Meliputi perancangan logo, manipulasi visual, poster promosi, dan aset digital marketing profesional.',
    900000,
    'Desain Grafis',
    'active'
  ),
  (
    'rpl-web-desain-dasar',
    'Paket RPL / Web Desain Dasar',
    'Fondasi coding web, struktur HTML, styling modern CSS, dan logika pemrograman interaktif JavaScript.',
    'Pelajari dasar Rekayasa Perangkat Lunak dan Web Desain dari nol dengan 24 pertemuan intensif @ 2 jam (120 menit). Bangun website responsif pertama Anda dengan standar web modern dan studi kasus langsung.',
    900000,
    'RPL & Web',
    'active'
  ),
  (
    'rpl-web-desain-terampil',
    'Paket RPL / Web Desain Terampil',
    'Tingkatkan keahlian web modern dengan komponen interaktif, framework, integrasi data, dan deployment proyek.',
    'Tingkat lanjutan Rekayasa Perangkat Lunak untuk web developer terampil dengan 24 pertemuan intensif @ 2 jam (120 menit). Fokus pada arsitektur antarmuka modern, dynamic UI, API integration, dan portofolio siap kerja.',
    900000,
    'RPL Terampil',
    'active'
  ),
  (
    'komputer-akuntansi',
    'Paket Komputer Akuntansi (MYOB / Accurate)',
    'Pengelolaan pembukuan keuangan dan siklus akuntansi perusahaan dagang & jasa menggunakan software MYOB dan Accurate.',
    'Kuasai pencatatan transaksi keuangan terkomputerisasi dengan 24 pertemuan intensif @ 2 jam (120 menit). Meliputi rekonsiliasi kas, jurnal penyesuaian, hingga pelaporan laba rugi dan neraca keuangan berstandar industri menggunakan MYOB dan Accurate.',
    750000,
    'Akuntansi',
    'active'
  )
on conflict (slug) do update set
  title = excluded.title,
  short_description = excluded.short_description,
  description = excluded.description,
  price = excluded.price,
  level = excluded.level,
  status = excluded.status;
