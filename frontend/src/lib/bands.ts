import type { Band } from "./api";

/** Pita kecocokan hanya untuk tampilan relatif (bukan persen/probabilitas). Pita negatif: netral dan bahasa lunak. */
export const BAND_WIDTH: Record<Band, number> = {
  "Sangat cocok": 96, "Cocok": 78, "Cukup cocok": 58, "Kurang cocok": 34, "Tidak cocok": 16,
};
export const BAND_NOTE: Record<Band, string> = {
  "Sangat cocok": "Profilmu sangat selaras dengan bidang ini.",
  "Cocok": "Profilmu selaras dengan bidang ini.",
  "Cukup cocok": "Ada beberapa kesesuaian dengan bidang ini.",
  "Kurang cocok": "Kesesuaian lebih rendah dari bidang lain. Tetap bisa dipertimbangkan bila kamu berminat.",
  "Tidak cocok": "Kesesuaian rendah menurut pola nilaimu saat ini; bukan larangan untuk memilihnya.",
};
export const isNegative = (b: Band) => b === "Kurang cocok" || b === "Tidak cocok";

export const CLUSTER_DESC: Record<string, string> = {
  TEK: "Merancang, membangun, dan mengoptimalkan sistem fisik: mesin, sipil, elektro, industri, kimia.",
  KOM: "Pengembangan perangkat lunak, data, jaringan, dan sistem informasi.",
  SNS: "Kajian dasar alam dan matematika: fisika, kimia, biologi, matematika, statistika.",
  KES: "Ilmu kesehatan dan kedokteran: kedokteran, keperawatan, farmasi, gizi, kesehatan masyarakat.",
  AGR: "Pertanian, kehutanan, perikanan, dan veteriner serta pengelolaan sumber daya hayati.",
  EKB: "Ekonomi, bisnis, akuntansi, dan manajemen organisasi.",
  HSK: "Hukum, ilmu sosial-politik, dan komunikasi.",
  PSP: "Psikologi dan pendidikan: perilaku manusia, pembelajaran, dan pengajaran.",
  HBS: "Humaniora, bahasa, seni, dan desain.",
};
export const CLUSTER_COLORS = ["purple", "mint", "peach"];
