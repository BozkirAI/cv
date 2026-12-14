export type ThemePresetId =
  | "bw-light"
  | "bw-dark"
  | "paper"
  | "midnight"
  | "terminal"
  | "slate"
  | "amber";

export type CVLanguage = "tr" | "en";

export type TemplateId =
  | "harvard"
  | "engineering"
  | "editorial"
  | "mtal-intern"
  | "fresh-grad"
  | "cover-letter";

export type FontId = "sans" | "serif" | "editorial" | "mono";

export type DensityId = "compact" | "balanced" | "spacious";

export type PhotoShape = "circle" | "square";

export type SectionId =
  | "summary"
  | "mtal"
  | "experience"
  | "education"
  | "projects"
  | "skills"
  | "certificates"
  | "languages"
  | "references";

export type EditorTabId =
  | "personal"
  | SectionId
  | "cover-letter"
  | "ats";

export interface SectionConfig {
  id: SectionId;
  visible: boolean;
}

export interface PersonalInfo {
  fullName: string;
  title: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  github: string;
  linkedin: string;
  photoDataUrl: string;
  mtalSchool: string;
  mtalField: string;
  mtalBranch: string;
  mtalGrade: string;
  mtalWorkshopSkills: string;
  mtalCoordinatorName: string;
  mtalCoordinatorTitle: string;
  mtalCoordinatorContact: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  kind: "work" | "internship";
  bullets: string[];
}

export interface EducationItem {
  id: string;
  school: string;
  degree: string;
  field: string;
  location: string;
  startDate: string;
  endDate: string;
  gpa: string;
  highlights: string;
}

export interface ProjectItem {
  id: string;
  name: string;
  role: string;
  url: string;
  techStack: string[];
  startDate: string;
  endDate: string;
  bullets: string[];
}

export interface SkillGroup {
  id: string;
  category: string;
  items: string[];
}

export interface CertificateItem {
  id: string;
  name: string;
  issuer: string;
  date: string;
  credentialId: string;
  url: string;
}

export interface LanguageItem {
  id: string;
  name: string;
  level: string;
}

export interface ReferenceItem {
  id: string;
  name: string;
  title: string;
  organization: string;
  email: string;
  phone: string;
  relation: string;
}

export interface CoverLetterData {
  recipientName: string;
  recipientTitle: string;
  companyName: string;
  companyAddress: string;
  date: string;
  subject: string;
  salutation: string;
  paragraphs: string[];
  closing: string;
}

export interface CVDocument {
  id: string;
  name: string;
  updatedAt: string;
  templateId: TemplateId;
  pairedCvTemplateId: Exclude<TemplateId, "cover-letter">;
  fontId: FontId;
  accentColor: string;
  density: DensityId;
  language: CVLanguage;
  showPhoto: boolean;
  photoShape: PhotoShape;
  showQr: boolean;
  qrUrl: string;
  fitScale: number;
  sections: SectionConfig[];
  personal: PersonalInfo;
  summary: string;
  experience: ExperienceItem[];
  education: EducationItem[];
  projects: ProjectItem[];
  skills: SkillGroup[];
  certificates: CertificateItem[];
  languages: LanguageItem[];
  references: ReferenceItem[];
  coverLetter: CoverLetterData;
}

export interface AppSettings {
  animationsEnabled: boolean;
  lowRamMode: boolean;
  openRouterApiKey: string;
  openRouterModel: string;
  hasSeenLanding: boolean;
}

export interface WorkspaceState {
  version: 1;
  activeId: string;
  profiles: CVDocument[];
  settings: AppSettings;
}

export interface AtsCheckItem {
  id: string;
  status: "pass" | "warn" | "fail";
  label: string;
  detail: string;
}

export interface WeakBulletFinding {
  section: "experience" | "projects";
  itemId: string;
  itemTitle: string;
  bulletIndex: number;
  text: string;
  reason: string;
}

export interface AtsAnalysisResult {
  overallScore: number;
  keywordMatchScore: number;
  impactScore: number;
  contactScore: number;
  structureScore: number;
  hasJobDescription: boolean;
  extractedKeywords: string[];
  matchedKeywords: string[];
  missingKeywords: string[];
  weakBullets: WeakBulletFinding[];
  checklist: AtsCheckItem[];
  wordCount: number;
  estimatedPageFill: number;
}
