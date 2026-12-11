export type CourseCatalogItem = {
  id: string;
  slug: string;
  title: string;
  short_description: string;
  description: string;
  price: number;
  level: string;
  status: "active" | "draft" | "inactive";
};

export type CourseApp = {
  name: string;
  mark: string;
  color: string;
};

export const fallbackCourses: CourseCatalogItem[] = [
  {
    id: "office-dasar",
    slug: "office-dasar",
    title: "Microsoft Office Dasar",
    short_description:
      "Fondasi Word, Excel, dan PowerPoint untuk belajar, bekerja, dan melamar pekerjaan.",
    description:
      "Kuasai keterampilan inti Microsoft Office melalui video terarah, latihan praktis, enam ujian, bimbingan remote, dan sertifikat resmi LPKP MENTARI.",
    price: 500_000,
    level: "Dasar",
    status: "active",
  },
  {
    id: "office-lanjutan",
    slug: "office-lanjutan",
    title: "Microsoft Office Lanjutan",
    short_description:
      "Naikkan kemampuan dokumen, pengolahan data, dan presentasi ke level profesional.",
    description:
      "Pelajari teknik lanjutan Word, Excel, dan PowerPoint dengan tugas berbasis kasus kerja, penilaian pengajar, bimbingan remote, dan sertifikat resmi.",
    price: 500_000,
    level: "Lanjutan",
    status: "active",
  },
  {
    id: "photoshop-coreldraw",
    slug: "photoshop-coreldraw",
    title: "Paket Photoshop dan Corel Draw",
    short_description:
      "Kuasai desain grafis, editing foto, dan pembuatan vektor kreatif untuk kebutuhan profesional & wirausaha.",
    description:
      "Pelajari software desain grafis terpopuler CorelDraw dan Adobe Photoshop dengan 24 pertemuan intensif @ 2 jam (120 menit). Meliputi perancangan logo, manipulasi visual, poster promosi, dan aset digital marketing profesional.",
    price: 900_000,
    level: "Desain Grafis",
    status: "active",
  },
  {
    id: "rpl-web-desain-dasar",
    slug: "rpl-web-desain-dasar",
    title: "Paket RPL / Web Desain Dasar",
    short_description:
      "Fondasi coding web, struktur HTML, styling modern CSS, dan logika pemrograman interaktif JavaScript.",
    description:
      "Pelajari dasar Rekayasa Perangkat Lunak dan Web Desain dari nol dengan 24 pertemuan intensif @ 2 jam (120 menit). Bangun website responsif pertama Anda dengan standar web modern dan studi kasus langsung.",
    price: 900_000,
    level: "RPL & Web",
    status: "active",
  },
  {
    id: "rpl-web-desain-terampil",
    slug: "rpl-web-desain-terampil",
    title: "Paket RPL / Web Desain Terampil",
    short_description:
      "Tingkatkan keahlian web modern dengan komponen interaktif, framework, integrasi data, dan deployment proyek.",
    description:
      "Tingkat lanjutan Rekayasa Perangkat Lunak untuk web developer terampil dengan 24 pertemuan intensif @ 2 jam (120 menit). Fokus pada arsitektur antarmuka modern, dynamic UI, API integration, dan portofolio siap kerja.",
    price: 900_000,
    level: "RPL Terampil",
    status: "active",
  },
  {
    id: "komputer-akuntansi",
    slug: "komputer-akuntansi",
    title: "Paket Komputer Akuntansi (MYOB / Accurate)",
    short_description:
      "Pengelolaan pembukuan keuangan dan siklus akuntansi perusahaan dagang & jasa menggunakan software MYOB dan Accurate.",
    description:
      "Kuasai pencatatan transaksi keuangan terkomputerisasi dengan 24 pertemuan intensif @ 2 jam (120 menit). Meliputi rekonsiliasi kas, jurnal penyesuaian, hingga pelaporan laba rugi dan neraca keuangan berstandar industri menggunakan MYOB dan Accurate.",
    price: 750_000,
    level: "Akuntansi",
    status: "active",
  },
  {
    id: "tkj-teknik-komputer-jaringan",
    slug: "tkj-teknik-komputer-jaringan",
    title: "Paket TKJ / Teknik Komputer Jaringan",
    short_description:
      "Perakitan hardware komputer, instalasi sistem operasi, troubleshooting PC, dan konfigurasi jaringan LAN/WLAN serta MikroTik.",
    description:
      "Pelajari keahlian teknisi komputer dan jaringan dari fondasi hingga mahir dengan 24 pertemuan intensif @ 2 jam (120 menit). Meliputi diagnosa & perakitan PC, instalasi sistem operasi & driver, pembuatan kabel jaringan UTP, konfigurasi router MikroTik, dan manajemen jaringan komputer.",
    price: 900_000,
    level: "TKJ & Jaringan",
    status: "active",
  },
];

export const learningApps = [
  { name: "Word", mark: "W", color: "office-word" },
  { name: "Excel", mark: "X", color: "office-excel" },
  { name: "PowerPoint", mark: "P", color: "office-powerpoint" },
] as const;

export const courseAppsMap: Record<string, readonly CourseApp[]> = {
  "office-dasar": [
    { name: "Word", mark: "W", color: "office-word" },
    { name: "Excel", mark: "X", color: "office-excel" },
    { name: "PowerPoint", mark: "P", color: "office-powerpoint" },
  ],
  "office-lanjutan": [
    { name: "Word", mark: "W", color: "office-word" },
    { name: "Excel", mark: "X", color: "office-excel" },
    { name: "PowerPoint", mark: "P", color: "office-powerpoint" },
  ],
  "photoshop-coreldraw": [
    { name: "Photoshop", mark: "Ps", color: "app-photoshop" },
    { name: "CorelDraw", mark: "Cd", color: "app-corel" },
  ],
  "rpl-web-desain-dasar": [
    { name: "HTML5", mark: "H", color: "app-html" },
    { name: "CSS3", mark: "C", color: "app-css" },
    { name: "JavaScript", mark: "JS", color: "app-js" },
  ],
  "rpl-web-desain-terampil": [
    { name: "HTML/CSS", mark: "UI", color: "app-html" },
    { name: "JavaScript", mark: "JS", color: "app-js" },
    { name: "Web App", mark: "W", color: "app-web" },
  ],
  "komputer-akuntansi": [
    { name: "MYOB", mark: "M", color: "app-myob" },
    { name: "Accurate", mark: "A", color: "app-accurate" },
  ],
  "tkj-teknik-komputer-jaringan": [
    { name: "Hardware", mark: "PC", color: "app-hardware" },
    { name: "LAN/WLAN", mark: "LAN", color: "app-network" },
    { name: "MikroTik", mark: "MT", color: "app-mikrotik" },
  ],
};

export const paymentAccount = {
  bank: "BNI",
  number: "1148288210",
  holder: "Muhammad Sofian",
} as const;

export function getCourseApps(slug: string): readonly CourseApp[] {
  return courseAppsMap[slug] ?? learningApps;
}

export const allApplicationOptions: readonly string[] = Array.from(
  new Set(Object.values(courseAppsMap).flatMap((apps) => apps.map((app) => app.name)))
);

export const courseCertificateCodeMap: Record<string, string> = {
  "office-dasar": "OFC-D",
  "office-lanjutan": "OFC-L",
  "photoshop-coreldraw": "DSG",
  "rpl-web-desain-dasar": "RPL-D",
  "rpl-web-desain-terampil": "RPL-T",
  "komputer-akuntansi": "AKT",
  "tkj-teknik-komputer-jaringan": "TKJ",
};

export function getCourseCertificateCode(slug?: string | null): string {
  if (!slug) return "LPKM";
  return courseCertificateCodeMap[slug] ?? "LPKM";
}

export function getCourseMonogram(slug: string, level: string): string {
  const apps = courseAppsMap[slug];
  if (apps?.[0]?.mark) return apps[0].mark;
  return level.slice(0, 2).toUpperCase();
}

export function getCourseDuration(slug: string): string {
  if (slug === "office-dasar" || slug === "office-lanjutan") {
    return "18 sesi + 6 ujian";
  }
  return "24x Pertemuan @ 2 Jam";
}

export function getCourseFeatures(slug: string): readonly string[] {
  if (slug === "office-dasar" || slug === "office-lanjutan") {
    return [
      "18 sesi bimbingan & praktik",
      "6 ujian praktik terstruktur",
      "Penilaian langsung pengajar",
      "Bimbingan remote WhatsApp & AnyDesk",
      "Sertifikat digital resmi LPKP MENTARI",
    ];
  }
  return [
    "24x pertemuan @ 2 jam (120 menit)",
    "Materi praktik & studi kasus nyata",
    "Penilaian ujian & feedback pengajar",
    "Bimbingan remote via WhatsApp & AnyDesk",
    "Sertifikat kompetensi resmi LPKP MENTARI",
  ];
}
