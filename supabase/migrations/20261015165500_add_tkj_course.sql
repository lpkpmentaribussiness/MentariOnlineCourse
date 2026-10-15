-- Migration: Tambah Paket 07 TKJ / Teknik Komputer Jaringan

insert into public.courses (slug, title, short_description, description, price, level, status)
values
  (
    'tkj-teknik-komputer-jaringan',
    'Paket TKJ / Teknik Komputer Jaringan',
    'Perakitan hardware komputer, instalasi sistem operasi, troubleshooting PC, dan konfigurasi jaringan LAN/WLAN serta MikroTik.',
    'Pelajari keahlian teknisi komputer dan jaringan dari fondasi hingga mahir dengan 24 pertemuan intensif @ 2 jam (120 menit). Meliputi diagnosa & perakitan PC, instalasi sistem operasi & driver, pembuatan kabel jaringan UTP, konfigurasi router MikroTik, dan manajemen jaringan komputer.',
    900000,
    'TKJ & Jaringan',
    'active'
  )
on conflict (slug) do update set
  title = excluded.title,
  short_description = excluded.short_description,
  description = excluded.description,
  price = excluded.price,
  level = excluded.level,
  status = excluded.status;
