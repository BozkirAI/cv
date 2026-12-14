import type { AppSettings, CVDocument, SectionConfig, WorkspaceState } from "../types/cv";
import { createSampleProfiles, DEFAULT_SECTIONS } from "./samples";
import { CV_LABELS } from "./i18n";

export const STORAGE_KEY = "bozkiredu-cv-studio-v1";
const IDB_NAME = "bozkiredu-cv-studio-db";
const IDB_STORE = "workspace";
const IDB_RECORD_KEY = "state-v1";

export const DEFAULT_SETTINGS: AppSettings = {
  animationsEnabled: true,
  lowRamMode: false,
  openRouterApiKey: "",
  openRouterModel: "openrouter/free",
  hasSeenLanding: false,
};

export function createInitialWorkspace(): WorkspaceState {
  const profiles = createSampleProfiles();
  return {
    version: 1,
    activeId: profiles[0].id,
    profiles,
    settings: { ...DEFAULT_SETTINGS },
  };
}

function sanitizeSections(raw: unknown): SectionConfig[] {
  if (!Array.isArray(raw)) return [...DEFAULT_SECTIONS];
  const validIds = new Set(DEFAULT_SECTIONS.map((s) => s.id));
  const seen = new Set<string>();
  const out: SectionConfig[] = [];
  for (const entry of raw) {
    if (
      entry &&
      typeof entry === "object" &&
      "id" in entry &&
      typeof entry.id === "string" &&
      validIds.has(entry.id as SectionConfig["id"]) &&
      !seen.has(entry.id)
    ) {
      seen.add(entry.id);
      out.push({
        id: entry.id as SectionConfig["id"],
        visible: Boolean((entry as { visible?: unknown }).visible),
      });
    }
  }
  for (const def of DEFAULT_SECTIONS) {
    if (!seen.has(def.id)) out.push({ ...def });
  }
  return out;
}

export function sanitizeDocument(raw: unknown, fallback: CVDocument): CVDocument {
  if (!raw || typeof raw !== "object") return fallback;
  const r = raw as Partial<CVDocument>;
  return {
    ...fallback,
    ...r,
    id: typeof r.id === "string" && r.id.trim() ? r.id : fallback.id,
    name: typeof r.name === "string" && r.name.trim() ? r.name : fallback.name,
    updatedAt: typeof r.updatedAt === "string" ? r.updatedAt : new Date().toISOString(),
    templateId: r.templateId ?? fallback.templateId,
    pairedCvTemplateId: r.pairedCvTemplateId ?? fallback.pairedCvTemplateId,
    fontId: r.fontId ?? fallback.fontId,
    accentColor: typeof r.accentColor === "string" ? r.accentColor : fallback.accentColor,
    density: r.density ?? fallback.density,
    language: r.language === "en" ? "en" : "tr",
    showPhoto: Boolean(r.showPhoto),
    photoShape: r.photoShape === "square" ? "square" : "circle",
    showQr: Boolean(r.showQr),
    qrUrl: typeof r.qrUrl === "string" ? r.qrUrl : fallback.qrUrl,
    fitScale: typeof r.fitScale === "number" && r.fitScale >= 0.72 && r.fitScale <= 1 ? r.fitScale : 1,
    sections: sanitizeSections(r.sections),
    personal: { ...fallback.personal, ...(r.personal ?? {}) },
    summary: typeof r.summary === "string" ? r.summary : fallback.summary,
    experience: Array.isArray(r.experience) ? r.experience : fallback.experience,
    education: Array.isArray(r.education) ? r.education : fallback.education,
    projects: Array.isArray(r.projects) ? r.projects : fallback.projects,
    skills: Array.isArray(r.skills) ? r.skills : fallback.skills,
    certificates: Array.isArray(r.certificates) ? r.certificates : fallback.certificates,
    languages: Array.isArray(r.languages) ? r.languages : fallback.languages,
    references: Array.isArray(r.references) ? r.references : fallback.references,
    coverLetter: {
      ...fallback.coverLetter,
      ...(r.coverLetter ?? {}),
      paragraphs: Array.isArray(r.coverLetter?.paragraphs)
        ? r.coverLetter.paragraphs
        : fallback.coverLetter.paragraphs,
    },
  };
}

export function loadWorkspaceSync(): WorkspaceState {
  const initial = createInitialWorkspace();
  if (typeof window === "undefined") return initial;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return initial;
    return parseWorkspaceJson(raw);
  } catch {
    return initial;
  }
}

export function serializeWorkspaceJson(state: WorkspaceState): string {
  return JSON.stringify(state, null, 2);
}

export function parseWorkspaceJson(jsonText: string): WorkspaceState {
  const fallback = createInitialWorkspace();
  const parsed = JSON.parse(jsonText) as Partial<WorkspaceState> | Partial<CVDocument>;

  // Support importing either a full WorkspaceState backup or a single CVDocument JSON
  if (parsed && typeof parsed === "object" && "profiles" in parsed && Array.isArray(parsed.profiles) && parsed.profiles.length > 0) {
    const profiles = parsed.profiles.map((p, idx) =>
      sanitizeDocument(p, fallback.profiles[idx % fallback.profiles.length])
    );
    const activeId =
      typeof parsed.activeId === "string" && profiles.some((p) => p.id === parsed.activeId)
        ? parsed.activeId
        : profiles[0].id;
    return {
      version: 1,
      activeId,
      profiles,
      settings: {
        ...DEFAULT_SETTINGS,
        ...(parsed.settings ?? {}),
      },
    };
  }

  if (parsed && typeof parsed === "object" && "personal" in parsed) {
    const single = sanitizeDocument(parsed, fallback.profiles[0]);
    return {
      ...fallback,
      activeId: single.id,
      profiles: [single, ...fallback.profiles.filter((p) => p.id !== single.id)],
    };
  }

  throw new Error("Geçersiz BozkırEdu CV yedek dosyası.");
}

function openIdb(): Promise<IDBDatabase | null> {
  if (typeof window === "undefined" || !("indexedDB" in window)) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function loadWorkspaceFromIdb(): Promise<WorkspaceState | null> {
  const db = await openIdb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, "readonly");
      const store = tx.objectStore(IDB_STORE);
      const req = store.get(IDB_RECORD_KEY);
      req.onsuccess = () => {
        if (typeof req.result === "string") {
          try {
            resolve(parseWorkspaceJson(req.result));
            return;
          } catch {
            resolve(null);
            return;
          }
        }
        resolve(null);
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function saveWorkspace(state: WorkspaceState): Promise<void> {
  const json = serializeWorkspaceJson(state);
  try {
    localStorage.setItem(STORAGE_KEY, json);
  } catch {
    // Quota exceeded (e.g. large photo): keep a lightweight mirror without base64 photos in localStorage while IndexedDB holds full data
    try {
      const slim: WorkspaceState = {
        ...state,
        profiles: state.profiles.map((p) => ({
          ...p,
          personal: { ...p.personal, photoDataUrl: "" },
        })),
      };
      localStorage.setItem(STORAGE_KEY, serializeWorkspaceJson(slim));
    } catch {
      // ignore
    }
  }

  const db = await openIdb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, "readwrite");
      tx.objectStore(IDB_STORE).put(json, IDB_RECORD_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export function exportDocumentToMarkdown(doc: CVDocument): string {
  const L = CV_LABELS[doc.language];
  const lines: string[] = [];

  lines.push(`# ${doc.personal.fullName || "Ad Soyad"}`);
  if (doc.personal.title) lines.push(`**${doc.personal.title}**`);
  lines.push("");

  const contacts = [
    doc.personal.email,
    doc.personal.phone,
    doc.personal.location,
    doc.personal.website,
    doc.personal.github,
    doc.personal.linkedin,
  ].filter(Boolean);
  if (contacts.length > 0) {
    lines.push(contacts.join(" | "));
    lines.push("");
  }

  for (const sec of doc.sections) {
    if (!sec.visible) continue;
    const title = L.sections[sec.id];

    if (sec.id === "summary" && doc.summary.trim()) {
      lines.push(`## ${title}`, "", doc.summary.trim(), "");
    } else if (sec.id === "mtal" && (doc.personal.mtalSchool || doc.personal.mtalField)) {
      lines.push(`## ${title}`, "");
      if (doc.personal.mtalSchool) lines.push(`- **${L.mtal.school}:** ${doc.personal.mtalSchool}`);
      if (doc.personal.mtalField) lines.push(`- **${L.mtal.field}:** ${doc.personal.mtalField}`);
      if (doc.personal.mtalBranch) lines.push(`- **${L.mtal.branch}:** ${doc.personal.mtalBranch}`);
      if (doc.personal.mtalGrade) lines.push(`- **${L.mtal.grade}:** ${doc.personal.mtalGrade}`);
      if (doc.personal.mtalWorkshopSkills) {
        lines.push(`- **${L.mtal.workshopSkills}:** ${doc.personal.mtalWorkshopSkills}`);
      }
      if (doc.personal.mtalCoordinatorName) {
        lines.push(
          `- **${L.mtal.coordinator}:** ${doc.personal.mtalCoordinatorName} (${doc.personal.mtalCoordinatorTitle}) — ${doc.personal.mtalCoordinatorContact}`
        );
      }
      lines.push("");
    } else if (sec.id === "experience" && doc.experience.length > 0) {
      lines.push(`## ${title}`, "");
      for (const exp of doc.experience) {
        const range = `${exp.startDate} – ${exp.current ? L.misc.present : exp.endDate}`;
        lines.push(`### ${exp.role} — ${exp.company}`);
        lines.push(`*${range}${exp.location ? ` | ${exp.location}` : ""}*`);
        for (const b of exp.bullets.filter((x) => x.trim())) {
          lines.push(`- ${b.trim()}`);
        }
        lines.push("");
      }
    } else if (sec.id === "education" && doc.education.length > 0) {
      lines.push(`## ${title}`, "");
      for (const edu of doc.education) {
        lines.push(`### ${edu.school}`);
        lines.push(
          `*${edu.degree}${edu.field ? `, ${edu.field}` : ""} (${edu.startDate} – ${edu.endDate})${edu.gpa ? ` | ${L.misc.gpa}: ${edu.gpa}` : ""}*`
        );
        if (edu.highlights) lines.push(edu.highlights);
        lines.push("");
      }
    } else if (sec.id === "projects" && doc.projects.length > 0) {
      lines.push(`## ${title}`, "");
      for (const proj of doc.projects) {
        lines.push(`### ${proj.name}${proj.role ? ` — ${proj.role}` : ""}`);
        if (proj.techStack.length > 0) lines.push(`*${proj.techStack.join(", ")}*`);
        if (proj.url) lines.push(proj.url);
        for (const b of proj.bullets.filter((x) => x.trim())) {
          lines.push(`- ${b.trim()}`);
        }
        lines.push("");
      }
    } else if (sec.id === "skills" && doc.skills.length > 0) {
      lines.push(`## ${title}`, "");
      for (const g of doc.skills) {
        if (g.items.length > 0) {
          lines.push(`- **${g.category}:** ${g.items.join(", ")}`);
        }
      }
      lines.push("");
    } else if (sec.id === "certificates" && doc.certificates.length > 0) {
      lines.push(`## ${title}`, "");
      for (const c of doc.certificates) {
        lines.push(`- **${c.name}** — ${c.issuer}${c.date ? ` (${c.date})` : ""}`);
      }
      lines.push("");
    } else if (sec.id === "languages" && doc.languages.length > 0) {
      lines.push(`## ${title}`, "");
      for (const l of doc.languages) {
        lines.push(`- **${l.name}:** ${l.level}`);
      }
      lines.push("");
    } else if (sec.id === "references" && doc.references.length > 0) {
      lines.push(`## ${title}`, "");
      for (const r of doc.references) {
        lines.push(`- **${r.name}**, ${r.title} (${r.organization}) — ${[r.email, r.phone].filter(Boolean).join(" / ")}`);
      }
      lines.push("");
    }
  }

  if (doc.coverLetter.paragraphs.some((p) => p.trim())) {
    lines.push("---", "", `## ${L.misc.coverLetterTitle}`, "");
    if (doc.coverLetter.companyName) lines.push(`**${doc.coverLetter.companyName}**`);
    if (doc.coverLetter.subject) lines.push(`**${L.misc.subject}:** ${doc.coverLetter.subject}`);
    lines.push("", doc.coverLetter.salutation, "");
    for (const p of doc.coverLetter.paragraphs.filter((x) => x.trim())) {
      lines.push(p.trim(), "");
    }
    lines.push(doc.coverLetter.closing, doc.personal.fullName);
  }

  return lines.join("\n").trim() + "\n";
}
