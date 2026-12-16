-- Seed 17 video materi MYOB v17 (PT Cemerlang) ke course komputer-akuntansi
-- 1. Geser ujian praktik eksisting (posisi 1 & 2) ke posisi 18 & 19 agar tidak bentrok unique(course_id, position)
do $$
declare
  v_course_id uuid;
begin
  select id into v_course_id from public.courses where slug = 'komputer-akuntansi';
  if v_course_id is null then
    raise exception 'Course komputer-akuntansi tidak ditemukan';
  end if;

  update public.lessons
  set position = position + 100
  where course_id = v_course_id and is_exam = true and position in (1, 2);

  update public.lessons
  set position = 18
  where course_id = v_course_id and is_exam = true and application = 'MYOB' and position = 101;

  update public.lessons
  set position = 19
  where course_id = v_course_id and is_exam = true and application = 'Accurate' and position = 102;
end $$;

-- 2. Insert 17 materi video MYOB (Part 1 diset is_preview = true untuk preview gratis publik)
with myob_lessons(position, title, description, video_url, is_preview) as (
  values
    (1, 'Part 1 - Setup Pajak PT Cemerlang pada MYOB v17', 'Pengaturan kode pajak (PPN/VAT) perusahaan dagang PT Cemerlang pada aplikasi MYOB Accounting v17.', 'https://stream.lpkpmentari.id/play/vid_817f87c5cd953e77/index.m3u8', true),
    (2, 'Part 2 - Setup Linked Account PT Cemerlang pada MYOB v17', 'Konfigurasi Linked Accounts (Accounts & Banking, Sales, Purchases) PT Cemerlang pada MYOB v17.', 'https://stream.lpkpmentari.id/play/vid_2824369af1bb560d/index.m3u8', false),
    (3, 'Part 3 - Setup Termin Pembayaran PT Cemerlang pada MYOB v17', 'Pengaturan termin pembayaran (Payment Terms) pelanggan dan pemasok PT Cemerlang pada MYOB v17.', 'https://stream.lpkpmentari.id/play/vid_fb37a170140052b3/index.m3u8', false),
    (4, 'Part 4 - Membuat Data Merchandise Inventory PT Cemerlang pada MYOB v17', 'Pembuatan daftar persediaan barang dagang (Merchandise Inventory) PT Cemerlang pada MYOB v17.', 'https://stream.lpkpmentari.id/play/vid_9881d54114a49a8f/index.m3u8', false),
    (5, 'Part 5 - Membuat Data Customer PT Cemerlang pada MYOB v17', 'Penginputan kartu data pelanggan (Customer Card File) PT Cemerlang pada MYOB v17.', 'https://stream.lpkpmentari.id/play/vid_234ed6742a40b21a/index.m3u8', false),
    (6, 'Part 6 - Membuat Data Supplier PT Cemerlang pada MYOB v17', 'Penginputan kartu data pemasok (Supplier Card File) PT Cemerlang pada MYOB v17.', 'https://stream.lpkpmentari.id/play/vid_53b89a78fac75dbb/index.m3u8', false),
    (7, 'Part 7 - Menginput Account List Balance PT Cemerlang pada MYOB v17', 'Penginputan saldo awal daftar akun (Account List Balance) PT Cemerlang pada MYOB v17.', 'https://stream.lpkpmentari.id/play/vid_5fbfbbad621a3991/index.m3u8', false),
    (8, 'Part 8 - Mengedit Inventory Balance PT Cemerlang pada MYOB v17', 'Pengeditan dan penyesuaian saldo awal persediaan barang (Inventory Balance) PT Cemerlang pada MYOB v17.', 'https://stream.lpkpmentari.id/play/vid_f01e6e220685b23e/index.m3u8', false),
    (9, 'Part 9 - Mengedit Customer Balance PT Cemerlang pada MYOB v17', 'Pengeditan saldo awal piutang pelanggan (Customer Balance) PT Cemerlang pada MYOB v17.', 'https://stream.lpkpmentari.id/play/vid_c25b59aad9cce848/index.m3u8', false),
    (10, 'Part 10 - Mengedit Supplier Balance PT Cemerlang pada MYOB v17', 'Pengeditan saldo awal utang pemasok (Supplier Balance) PT Cemerlang pada MYOB v17.', 'https://stream.lpkpmentari.id/play/vid_208bbc7cc57fcef7/index.m3u8', false),
    (11, 'Part 11 - Menginput Transaksi PT Cemerlang (Seri 1) pada MYOB v17', 'Praktik penginputan transaksi keuangan PT Cemerlang pada MYOB v17 (Seri 1).', 'https://stream.lpkpmentari.id/play/vid_81e639cfd5a7b548/index.m3u8', false),
    (12, 'Part 12 - Menginput Transaksi PT Cemerlang (Seri 2) pada MYOB v17', 'Praktik penginputan transaksi keuangan PT Cemerlang pada MYOB v17 (Seri 2).', 'https://stream.lpkpmentari.id/play/vid_8dafc0d5f034f2ed/index.m3u8', false),
    (13, 'Part 13 - Mengedit Transaksi Sales (Dokumen 5) pada MYOB v17', 'Cara mengedit transaksi penjualan (Sales - Dokumen 5) PT Cemerlang pada MYOB v17.', 'https://stream.lpkpmentari.id/play/vid_05b3eb5ffd332612/index.m3u8', false),
    (14, 'Part 14 - Mengedit Transaksi Pay Bill (Dokumen 6) pada MYOB v17', 'Cara mengedit transaksi pelunasan utang dagang (Pay Bill - Dokumen 6) PT Cemerlang pada MYOB v17.', 'https://stream.lpkpmentari.id/play/vid_2f80c3e50bb20ffd/index.m3u8', false),
    (15, 'Part 15 - Mengedit Transaksi Sales Return (Dokumen 7) pada MYOB v17', 'Cara mengedit transaksi retur penjualan (Sales Return - Dokumen 7) PT Cemerlang pada MYOB v17.', 'https://stream.lpkpmentari.id/play/vid_0060a40bbc8d5733/index.m3u8', false),
    (16, 'Part 16 - Mengedit Transaksi Purchases (Dokumen 10) pada MYOB v17', 'Cara mengedit transaksi pembelian (Purchases - Dokumen 10) PT Cemerlang pada MYOB v17.', 'https://stream.lpkpmentari.id/play/vid_257f055e359b7c6a/index.m3u8', false),
    (17, 'Part 17 - Mengedit Transaksi Purchases Return (Dokumen 11) pada MYOB v17', 'Cara mengedit transaksi retur pembelian (Purchases Return - Dokumen 11) PT Cemerlang pada MYOB v17.', 'https://stream.lpkpmentari.id/play/vid_eee88f0b6c0b9218/index.m3u8', false)
)
insert into public.lessons (
  course_id, application, title, description, instructions, video_url, position, is_exam, is_preview
)
select
  c.id,
  'MYOB',
  m.title,
  m.description,
  'Pelajari video tutorial MYOB v17 ini dan praktikkan langsung langkah-langkahnya pada aplikasi MYOB Anda.',
  m.video_url,
  m.position,
  false,
  m.is_preview
from myob_lessons m
join public.courses c on c.slug = 'komputer-akuntansi'
on conflict (course_id, position) do update set
  application = excluded.application,
  title = excluded.title,
  description = excluded.description,
  instructions = excluded.instructions,
  video_url = excluded.video_url,
  is_exam = excluded.is_exam,
  is_preview = excluded.is_preview;
