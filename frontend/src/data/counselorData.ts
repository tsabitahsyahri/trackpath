export type CounselorStudent = {
  id: number;
  initials: string;
  name: string;
  nisn: string;
  className: string;
  average: string;
  trendText: string;
  recommendation: string;
  matchScore: number;
  matchLabel: string;
  status: "Lengkap" | "Perlu ditinjau" | "Belum Lengkap";
  updatedAt: string;
  academicBars: { subject: string; score: number }[];
  topMajors: { name: string; score: number }[];
  skillGaps: { code: string; name: string; priority: string }[];
  defaultNote: string;
};

export type ProgramDetailData = {
  category: string;
  name: string;
  description: string;
  tags: string[];
  topics: string[];
  careers: { code: string; title: string; desc: string; badge: string }[];
  projectionScore: number;
  projectionTitle: string;
  projectionDesc: string;
  competencies: string[];
};

export const counselorProfile = {
  name: "Rina Setiawati, S.Pd.",
  shortName: "Rina Setiawati",
  initials: "RS",
  role: "Guru Bimbingan Konseling",
  nip: "19870612 201402 2 004",
  email: "rina.setiawati@smanusantara.sch.id",
  phone: "0812 3456 7890",
  school: "SMA Negeri 1 Nusantara",
  schoolInitials: "SN",
  schoolMeta: "NPSN 20109901 · Jakarta Selatan",
  stats: {
    totalStudents: 128,
    classes: 6,
    sessions: 24,
    completeAcademic: 104,
    completePercent: 81,
    analyzed: 96,
    analyzedThisWeek: 8,
    needsAttention: 12,
  },
};

export const fieldDistribution = [
  { label: "Teknologi Informasi", percent: 32, color: "#7968DC" },
  { label: "Kesehatan", percent: 26, color: "#69BCA0" },
  { label: "Bisnis", percent: 22, color: "#EE9980" },
  { label: "Pendidikan", percent: 12, color: "#DCB44B" },
  { label: "Lainnya", percent: 8, color: "#8EB2D2" },
];

export const attentionStudents = [
  { id: 5, initials: "DK", name: "Dimas Kurniawan", reason: "Data akademik belum lengkap", bg: "#EFEBFF" },
  { id: 6, initials: "NP", name: "Nadia Putri", reason: "Hasil analisis belum ditinjau", bg: "#DEF4ED" },
  { id: 7, initials: "RF", name: "Rizky Fauzan", reason: "Data akademik belum lengkap", bg: "#FFF0CE" },
];

export const recentActivities = [
  { initials: "AN", text: "Alya Nurfadila melengkapi data akademik", time: "2 jam lalu", studentId: 0 },
  { initials: "BR", text: "Bagas Ramadhan menerima hasil prediksi baru", time: "Kemarin", studentId: 1 },
  { initials: "CM", text: "Profil Citra Maharani diperbarui", time: "3 hari lalu", studentId: 2 },
];

export const classCompletion = [
  { label: "XII IPA 1 · 94%", bg: "#E8F8F2" },
  { label: "XII IPA 2 · 88%", bg: "#EEEAFF" },
  { label: "XII IPS 1 · 76%", bg: "#FFF0CE" },
];

export const counselorStudents: CounselorStudent[] = [
  {
    id: 0,
    initials: "AN",
    name: "Alya Nurfadila",
    nisn: "0064512789",
    className: "XII IPA 1",
    average: "87,4",
    trendText: "Naik 1,8 poin dari semester lalu",
    recommendation: "Teknologi Informasi",
    matchScore: 92,
    matchLabel: "Kategori kecocokan sangat tinggi",
    status: "Lengkap",
    updatedAt: "2 jam lalu",
    academicBars: [
      { subject: "Matematika", score: 92 },
      { subject: "Bahasa Inggris", score: 88 },
      { subject: "Informatika", score: 95 },
      { subject: "Fisika", score: 89 },
    ],
    topMajors: [
      { name: "Teknologi Informasi", score: 92 },
      { name: "Sistem Informasi", score: 87 },
      { name: "Teknik Industri", score: 84 },
    ],
    skillGaps: [
      { code: "01", name: "Statistika terapan", priority: "Prioritas tinggi" },
      { code: "02", name: "Presentasi teknis", priority: "Prioritas sedang" },
      { code: "03", name: "Manajemen proyek", priority: "Prioritas sedang" },
    ],
    defaultNote:
      "Siswa memiliki minat kuat di bidang teknologi dan data. Siap diarahkan untuk jalur SNBP pada program studi Teknologi Informasi.",
  },
  {
    id: 1,
    initials: "BR",
    name: "Bagas Ramadhan",
    nisn: "0078123456",
    className: "XII IPA 2",
    average: "85,8",
    trendText: "Stabil dibanding semester lalu",
    recommendation: "Teknik Mesin",
    matchScore: 89,
    matchLabel: "Kategori kecocokan tinggi",
    status: "Lengkap",
    updatedAt: "Kemarin",
    academicBars: [
      { subject: "Matematika", score: 88 },
      { subject: "Bahasa Inggris", score: 84 },
      { subject: "Informatika", score: 85 },
      { subject: "Fisika", score: 91 },
    ],
    topMajors: [
      { name: "Teknik Mesin", score: 89 },
      { name: "Teknik Industri", score: 85 },
      { name: "Teknik Elektro", score: 82 },
    ],
    skillGaps: [
      { code: "01", name: "Desain CAD dasar", priority: "Prioritas tinggi" },
      { code: "02", name: "Analisis mekanika", priority: "Prioritas sedang" },
      { code: "03", name: "Kolaborasi tim", priority: "Prioritas sedang" },
    ],
    defaultNote:
      "Nilai Fisika dan Matematika sangat mendukung bidang teknik. Disarankan mengikuti pendampingan pemilihan kampus teknik.",
  },
  {
    id: 2,
    initials: "CM",
    name: "Citra Maharani",
    nisn: "0083412901",
    className: "XII IPA 1",
    average: "88,1",
    trendText: "Naik 1,2 poin dari semester lalu",
    recommendation: "Kedokteran",
    matchScore: 87,
    matchLabel: "Kategori kecocokan tinggi",
    status: "Lengkap",
    updatedAt: "3 hari lalu",
    academicBars: [
      { subject: "Matematika", score: 86 },
      { subject: "Bahasa Inggris", score: 90 },
      { subject: "Biologi", score: 94 },
      { subject: "Kimia", score: 90 },
    ],
    topMajors: [
      { name: "Kedokteran", score: 87 },
      { name: "Farmasi", score: 84 },
      { name: "Kesehatan Masyarakat", score: 81 },
    ],
    skillGaps: [
      { code: "01", name: "Penalaran ilmiah klinis", priority: "Prioritas tinggi" },
      { code: "02", name: "Manajemen stres belajar", priority: "Prioritas sedang" },
      { code: "03", name: "Komunikasi empatik", priority: "Prioritas sedang" },
    ],
    defaultNote:
      "Konsisten unggul pada mata pelajaran Biologi dan Kimia. Perlu simulasi UTBK berkala untuk menjaga kesiapan.",
  },
  {
    id: 3,
    initials: "DP",
    name: "Dimas Pratama",
    nisn: "0091283786",
    className: "XII IPS 1",
    average: "83,6",
    trendText: "Naik 2,4 poin dari semester lalu",
    recommendation: "Manajemen",
    matchScore: 86,
    matchLabel: "Kategori kecocokan tinggi",
    status: "Perlu ditinjau",
    updatedAt: "2 jam lalu",
    academicBars: [
      { subject: "Matematika", score: 90 },
      { subject: "Bahasa Inggris", score: 88 },
      { subject: "Informatika", score: 92 },
      { subject: "Fisika", score: 82 },
    ],
    topMajors: [
      { name: "Manajemen", score: 86 },
      { name: "Sistem Informasi", score: 81 },
      { name: "Data Science", score: 77 },
    ],
    skillGaps: [
      { code: "01", name: "Analisis data", priority: "Prioritas tinggi" },
      { code: "02", name: "Komunikasi akademik", priority: "Prioritas sedang" },
      { code: "03", name: "Pemecahan masalah", priority: "Prioritas sedang" },
    ],
    defaultNote:
      "Diskusikan pilihan program studi utama dan alternatif. Siswa menunjukkan minat kuat pada bidang teknologi serta membutuhkan penguatan komunikasi akademik.",
  },
  {
    id: 4,
    initials: "FA",
    name: "Farah Azzahra",
    nisn: "0079941205",
    className: "XII IPA 3",
    average: "86,9",
    trendText: "Naik 1,5 poin dari semester lalu",
    recommendation: "Arsitektur",
    matchScore: 84,
    matchLabel: "Kategori kecocokan tinggi",
    status: "Lengkap",
    updatedAt: "4 hari lalu",
    academicBars: [
      { subject: "Matematika", score: 89 },
      { subject: "Bahasa Inggris", score: 86 },
      { subject: "Informatika", score: 84 },
      { subject: "Fisika", score: 87 },
    ],
    topMajors: [
      { name: "Arsitektur", score: 84 },
      { name: "Desain Interior", score: 80 },
      { name: "Teknik Sipil", score: 78 },
    ],
    skillGaps: [
      { code: "01", name: "Portofolio sketsa ruang", priority: "Prioritas tinggi" },
      { code: "02", name: "Geometri ruang", priority: "Prioritas sedang" },
      { code: "03", name: "Presentasi desain", priority: "Prioritas sedang" },
    ],
    defaultNote:
      "Kreativitas visual baik dan nilai Matematika mendukung. Jadwalkan review portofolio arsitektur sebelum pendaftaran.",
  },
  {
    id: 5,
    initials: "DK",
    name: "Dimas Kurniawan",
    nisn: "0085129034",
    className: "XII IPA 2",
    average: "80,2",
    trendText: "Data semester 5 belum lengkap",
    recommendation: "Teknik Elektro",
    matchScore: 79,
    matchLabel: "Kategori kecocokan cukup",
    status: "Belum Lengkap",
    updatedAt: "5 hari lalu",
    academicBars: [
      { subject: "Matematika", score: 81 },
      { subject: "Bahasa Inggris", score: 78 },
      { subject: "Informatika", score: 83 },
      { subject: "Fisika", score: 79 },
    ],
    topMajors: [
      { name: "Teknik Elektro", score: 79 },
      { name: "Teknik Komputer", score: 76 },
      { name: "Pendidikan Teknik", score: 73 },
    ],
    skillGaps: [
      { code: "01", name: "Kelengkapan rapor semester 5", priority: "Prioritas tinggi" },
      { code: "02", name: "Dasar rangkaian logika", priority: "Prioritas sedang" },
      { code: "03", name: "Manajemen waktu belajar", priority: "Prioritas sedang" },
    ],
    defaultNote:
      "Segera koordinasikan dengan wali kelas untuk melengkapi nilai semester 5 agar hasil prediksi lebih akurat.",
  },
  {
    id: 6,
    initials: "NP",
    name: "Nadia Putri",
    nisn: "0089912340",
    className: "XII IPS 1",
    average: "84,5",
    trendText: "Naik 1,1 poin dari semester lalu",
    recommendation: "Psikologi",
    matchScore: 85,
    matchLabel: "Kategori kecocokan tinggi",
    status: "Perlu ditinjau",
    updatedAt: "1 hari lalu",
    academicBars: [
      { subject: "Matematika", score: 82 },
      { subject: "Bahasa Inggris", score: 89 },
      { subject: "Bahasa Indonesia", score: 88 },
      { subject: "Informatika", score: 81 },
    ],
    topMajors: [
      { name: "Psikologi", score: 85 },
      { name: "Ilmu Komunikasi", score: 82 },
      { name: "Bimbingan Konseling", score: 79 },
    ],
    skillGaps: [
      { code: "01", name: "Metodologi riset sosial", priority: "Prioritas tinggi" },
      { code: "02", name: "Penalaran verbal", priority: "Prioritas sedang" },
      { code: "03", name: "Statistika dasar", priority: "Prioritas sedang" },
    ],
    defaultNote:
      "Hasil analisis baru saja keluar dan belum ditinjau bersama siswa. Jadwalkan sesi konseling minggu ini.",
  },
  {
    id: 7,
    initials: "RF",
    name: "Rizky Fauzan",
    nisn: "0090012781",
    className: "XII IPA 3",
    average: "79,4",
    trendText: "Perlu pembaruan nilai semester 4–5",
    recommendation: "Akuntansi",
    matchScore: 76,
    matchLabel: "Kategori kecocokan cukup",
    status: "Belum Lengkap",
    updatedAt: "6 hari lalu",
    academicBars: [
      { subject: "Matematika", score: 82 },
      { subject: "Bahasa Inggris", score: 77 },
      { subject: "Bahasa Indonesia", score: 80 },
      { subject: "Informatika", score: 78 },
    ],
    topMajors: [
      { name: "Akuntansi", score: 76 },
      { name: "Manajemen", score: 74 },
      { name: "Ekonomi Pembangunan", score: 71 },
    ],
    skillGaps: [
      { code: "01", name: "Pemutakhiran nilai akademik", priority: "Prioritas tinggi" },
      { code: "02", name: "Literasi keuangan", priority: "Prioritas sedang" },
      { code: "03", name: "Eksplorasi minat karier", priority: "Prioritas sedang" },
    ],
    defaultNote:
      "Siswa belum melengkapi data nilai rapor terbaru. Perlu pendampingan pengisian data dan diskusi minat studi.",
  },
];

export const programDetails: Record<string, ProgramDetailData> = {
  "Sistem Informasi": {
    category: "BISNIS DAN TEKNOLOGI",
    name: "Sistem Informasi",
    description:
      "Program studi yang menghubungkan teknologi, proses bisnis, dan manusia untuk merancang sistem informasi yang efektif bagi organisasi.",
    tags: ["Sarjana · S1", "Durasi ± 4 tahun", "Prospek berkembang"],
    topics: [
      "Analisis Proses Bisnis",
      "Basis Data",
      "Pemrograman Web",
      "Manajemen Proyek",
      "Business Intelligence",
      "Audit Sistem",
    ],
    careers: [
      {
        code: "01",
        title: "Business Analyst",
        desc: "Menerjemahkan kebutuhan bisnis menjadi solusi digital",
        badge: "Potensi tinggi",
      },
      {
        code: "02",
        title: "System Analyst",
        desc: "Merancang kebutuhan dan alur sistem organisasi",
        badge: "Potensi tinggi",
      },
      {
        code: "03",
        title: "Product Manager",
        desc: "Mengembangkan produk digital sesuai kebutuhan pengguna",
        badge: "Potensi tinggi",
      },
      {
        code: "04",
        title: "ERP Consultant",
        desc: "Membantu implementasi sistem bisnis terintegrasi",
        badge: "Potensi tinggi",
      },
    ],
    projectionScore: 88,
    projectionTitle: "Prospek Positif",
    projectionDesc:
      "Prospek tetap kuat karena perusahaan membutuhkan penghubung antara strategi bisnis dan teknologi, terutama dalam transformasi proses serta pengembangan produk digital.",
    competencies: ["Analisis bisnis", "Perancangan sistem", "Komunikasi", "Manajemen proyek"],
  },
  "Teknologi Informasi": {
    category: "TEKNOLOGI DAN REKAYASA",
    name: "Teknologi Informasi",
    description:
      "Program studi yang berfokus pada pengembangan perangkat lunak, infrastruktur jaringan, keamanan siber, dan pengelolaan data modern.",
    tags: ["Sarjana · S1", "Durasi ± 4 tahun", "Prospek sangat tinggi"],
    topics: [
      "Algoritma & Pemrograman",
      "Jaringan Komputer",
      "Keamanan Siber",
      "Cloud Computing",
      "Pengembangan Aplikasi Web",
      "Kecerdasan Buatan",
    ],
    careers: [
      {
        code: "01",
        title: "Software Engineer",
        desc: "Merancang dan membangun aplikasi skala produksi",
        badge: "Potensi tinggi",
      },
      {
        code: "02",
        title: "Cloud Architect",
        desc: "Mengelola infrastruktur cloud yang aman dan andal",
        badge: "Potensi tinggi",
      },
      {
        code: "03",
        title: "Cybersecurity Analyst",
        desc: "Melindungi sistem dan data organisasi dari ancaman",
        badge: "Potensi tinggi",
      },
      {
        code: "04",
        title: "DevOps Engineer",
        desc: "Mengotomasi proses integrasi dan rilis perangkat lunak",
        badge: "Potensi tinggi",
      },
    ],
    projectionScore: 92,
    projectionTitle: "Prospek Sangat Positif",
    projectionDesc:
      "Kebutuhan talenta teknologi informasi terus bertumbuh di hampir seluruh sektor industri seiring percepatan digitalisasi layanan.",
    competencies: ["Logika pemrograman", "Pemecahan masalah", "Keamanan sistem", "Kolaborasi tim"],
  },
  Manajemen: {
    category: "EKONOMI DAN BISNIS",
    name: "Manajemen",
    description:
      "Program studi yang membekali mahasiswa dengan kemampuan perencanaan strategis, kepemimpinan organisasi, pemasaran, dan pengelolaan keuangan.",
    tags: ["Sarjana · S1", "Durasi ± 4 tahun", "Prospek luas"],
    topics: [
      "Manajemen Strategis",
      "Perilaku Organisasi",
      "Manajemen Pemasaran",
      "Manajemen Keuangan",
      "Operasi & Rantai Pasok",
      "Kewirausahaan",
    ],
    careers: [
      {
        code: "01",
        title: "Management Trainee",
        desc: "Jalur akselerasi kepemimpinan di perusahaan besar",
        badge: "Potensi tinggi",
      },
      {
        code: "02",
        title: "Marketing Strategist",
        desc: "Merancang strategi pertumbuhan merek dan pasar",
        badge: "Potensi tinggi",
      },
      {
        code: "03",
        title: "Operations Manager",
        desc: "Mengoptimalkan efisiensi proses operasional bisnis",
        badge: "Potensi tinggi",
      },
      {
        code: "04",
        title: "Business Development",
        desc: "Membuka peluang kemitraan dan ekspansi bisnis baru",
        badge: "Potensi tinggi",
      },
    ],
    projectionScore: 85,
    projectionTitle: "Prospek Stabil & Luas",
    projectionDesc:
      "Lulusan manajemen dibutuhkan di berbagai lini industri mulai dari korporasi, startup, hingga sektor publik dan wirausaha.",
    competencies: ["Kepemimpinan", "Komunikasi bisnis", "Analisis keuangan", "Pengambilan keputusan"],
  },
};

export function getProgramDetail(name: string): ProgramDetailData {
  if (programDetails[name]) return programDetails[name];
  return {
    category: "BIDANG STUDI PILIHAN",
    name,
    description: `Program studi ${name} mempersiapkan mahasiswa dengan landasan teori, praktik terapan, dan kompetensi profesional yang relevan dengan kebutuhan industri.`,
    tags: ["Sarjana · S1", "Durasi ± 4 tahun", "Prospek berkembang"],
    topics: [
      "Dasar Keilmuan Bidang",
      "Metodologi Analisis",
      "Praktikum & Studi Kasus",
      "Manajemen Proyek",
      "Etika Profesi",
      "Tugas Akhir Terapan",
    ],
    careers: [
      {
        code: "01",
        title: `Spesialis ${name}`,
        desc: "Mengaplikasikan keahlian inti di dunia kerja profesional",
        badge: "Potensi tinggi",
      },
      {
        code: "02",
        title: "Analis & Konsultan",
        desc: "Memberikan rekomendasi solusi berbasis data dan riset",
        badge: "Potensi tinggi",
      },
      {
        code: "03",
        title: "Peneliti Muda",
        desc: "Mengembangkan inovasi serta kajian ilmiah lanjutan",
        badge: "Potensi tinggi",
      },
      {
        code: "04",
        title: "Manajer Proyek",
        desc: "Mengelola inisiatif lintas tim secara terstruktur",
        badge: "Potensi tinggi",
      },
    ],
    projectionScore: 84,
    projectionTitle: "Prospek Positif",
    projectionDesc:
      "Bidang studi ini memiliki relevansi jangka panjang dan dapat dikombinasikan dengan penguasaan literasi digital.",
    competencies: ["Berpikir kritis", "Komunikasi akademik", "Kolaborasi", "Pemecahan masalah"],
  };
}
