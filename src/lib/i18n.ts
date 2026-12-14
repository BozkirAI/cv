import type { CVLanguage, DensityId, FontId, SectionId, TemplateId } from "../types/cv";

export interface CVLabels {
  sections: Record<SectionId, string>;
  contact: {
    email: string;
    phone: string;
    location: string;
    website: string;
    github: string;
    linkedin: string;
  };
  mtal: {
    badge: string;
    school: string;
    field: string;
    branch: string;
    grade: string;
    workshopSkills: string;
    coordinator: string;
  };
  misc: {
    present: string;
    internshipBadge: string;
    gpa: string;
    credential: string;
    portfolioQr: string;
    coverLetterTitle: string;
    subject: string;
    recipient: string;
    referencesAvailable: string;
  };
}

export const CV_LABELS: Record<CVLanguage, CVLabels> = {
  tr: {
    sections: {
      summary: "Özet",
      mtal: "MTAL Staj ve Atölye Bilgileri",
      experience: "Deneyim ve Staj",
      education: "Eğitim",
      projects: "Projeler ve Açık Kaynak",
      skills: "Teknik ve Sosyal Beceriler",
      certificates: "Sertifikalar",
      languages: "Yabancı Dil",
      references: "Referanslar",
    },
    contact: {
      email: "E-posta",
      phone: "Telefon",
      location: "Konum",
      website: "Web",
      github: "GitHub",
      linkedin: "LinkedIn",
    },
    mtal: {
      badge: "MTAL 12. Sınıf · İşletmede Beceri Eğitimi Staj Dosyası",
      school: "Okul",
      field: "Alan",
      branch: "Dal",
      grade: "Sınıf",
      workshopSkills: "Atölye ve Laboratuvar Becerileri",
      coordinator: "Alan / Koordinatör Öğretmen Referansı",
    },
    misc: {
      present: "Devam Ediyor",
      internshipBadge: "Staj",
      gpa: "Not Ort.",
      credential: "Belge No",
      portfolioQr: "Portföy / GitHub",
      coverLetterTitle: "Ön Yazı",
      subject: "Konu",
      recipient: "Sayın",
      referencesAvailable: "Talep üzerine sunulabilir.",
    },
  },
  en: {
    sections: {
      summary: "Summary",
      mtal: "Vocational Internship & Workshop Profile",
      experience: "Experience & Internships",
      education: "Education",
      projects: "Projects & Open Source",
      skills: "Technical & Soft Skills",
      certificates: "Certifications",
      languages: "Languages",
      references: "References",
    },
    contact: {
      email: "Email",
      phone: "Phone",
      location: "Location",
      website: "Website",
      github: "GitHub",
      linkedin: "LinkedIn",
    },
    mtal: {
      badge: "Vocational Technical High School · Internship Dossier",
      school: "School",
      field: "Field",
      branch: "Track",
      grade: "Grade",
      workshopSkills: "Workshop & Lab Competencies",
      coordinator: "Faculty / Internship Coordinator Reference",
    },
    misc: {
      present: "Present",
      internshipBadge: "Internship",
      gpa: "GPA",
      credential: "ID",
      portfolioQr: "Portfolio / GitHub",
      coverLetterTitle: "Cover Letter",
      subject: "Subject",
      recipient: "Dear",
      referencesAvailable: "Available upon request.",
    },
  },
};

export function getSectionLabel(id: SectionId, lang: CVLanguage): string {
  return CV_LABELS[lang].sections[id];
}

export interface TemplateMeta {
  id: TemplateId;
  name: string;
  shortName: string;
  tagline: string;
  atsBadge: string;
  layoutKind: "single" | "two-column" | "letter";
}

export const TEMPLATES: TemplateMeta[] = [
  {
    id: "harvard",
    name: "Klasik Harvard / Akademik",
    shortName: "Harvard",
    tagline: "%100 ATS makine okuma garantili tek sütunlu akademik dizgi",
    atsBadge: "%100 ATS",
    layoutKind: "single",
  },
  {
    id: "engineering",
    name: "Modern Yazılım ve Mühendislik",
    shortName: "Mühendislik",
    tagline: "GitHub, teknoloji yığını ve ölçülebilir proje odaklı net düzen",
    atsBadge: "ATS + Teknik",
    layoutKind: "single",
  },
  {
    id: "editorial",
    name: "Bozkır Editöryal İki Sütun",
    shortName: "Editöryal",
    tagline: "BozkırEdu tipografi diliyle yüksek okunurluklu iki sütun tasarım",
    atsBadge: "Editöryal",
    layoutKind: "two-column",
  },
  {
    id: "mtal-intern",
    name: "MTAL 12. Sınıf Staj Özel",
    shortName: "MTAL Staj",
    tagline: "Alan/Dal, atölye becerileri ve öğretmen referanslı staj dosyası",
    atsBadge: "MTAL Özel",
    layoutKind: "single",
  },
  {
    id: "fresh-grad",
    name: "Yeni Mezun / İlk İş",
    shortName: "Yeni Mezun",
    tagline: "Eğitim, proje ve sertifikaları öne çıkaran dengeli modern akış",
    atsBadge: "İlk İş",
    layoutKind: "single",
  },
  {
    id: "cover-letter",
    name: "Uyumlu Ön Yazı (Cover Letter)",
    shortName: "Ön Yazı",
    tagline: "Seçili CV şablonuyla birebir aynı başlık ve tipografide mektup",
    atsBadge: "Uyumlu",
    layoutKind: "letter",
  },
];

export const FONT_OPTIONS: { id: FontId; label: string; sample: string }[] = [
  { id: "sans", label: "Plus Jakarta Sans", sample: "Modern" },
  { id: "serif", label: "Klasik Serif", sample: "Akademik" },
  { id: "editorial", label: "Editöryal Serif", sample: "Dergi" },
  { id: "mono", label: "Teknik Mono Başlık", sample: "Mühendis" },
];

export const ACCENT_COLORS: { hex: string; label: string }[] = [
  { hex: "#111827", label: "Saf Mürekkep" },
  { hex: "#1d3557", label: "Akademik Lacivert" },
  { hex: "#14532d", label: "Çam Yeşili" },
  { hex: "#9a3412", label: "Bozkır Bakırı" },
  { hex: "#6b2135", label: "Bordo" },
  { hex: "#0f4c81", label: "Çelik Mavisi" },
];

export const DENSITY_OPTIONS: { id: DensityId; label: string }[] = [
  { id: "compact", label: "Sıkışık" },
  { id: "balanced", label: "Dengeli" },
  { id: "spacious", label: "Ferah" },
];
