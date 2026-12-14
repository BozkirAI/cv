import { describe, expect, it } from "vitest";
import { analyzeAts, extractKeywordsFromJob, normalizeTr } from "../ats";
import { CV_LABELS, getSectionLabel } from "../i18n";
import {
  createSampleProfiles,
  duplicateProfile,
  reorderSections,
  toggleSectionVisibility,
} from "../samples";
import {
  createInitialWorkspace,
  exportDocumentToMarkdown,
  parseWorkspaceJson,
  serializeWorkspaceJson,
} from "../storage";
import { generateQrMatrix, qrMatrixToPath } from "../qr";
import { buildCoverLetterPrompt, buildRewriteBulletPrompt, DEFAULT_FREE_MODELS } from "../openrouter";

describe("ATS anahtar kelime eşleşme ve skorlama motoru", () => {
  it("Türkçe karakter normalizasyonunu (İ, I, ş, ğ, ü, ö, ç) doğru uygular", () => {
    expect(normalizeTr("İSTANBUL Bilişim Geliştirme ÇÖZÜM")).toBe("istanbul bilisim gelistirme cozum");
  });

  it("iş ilanından teknik anahtar kelimeleri çıkarır ve eşleşme puanını hesaplar", () => {
    const [mtalProfile] = createSampleProfiles();
    const jd = `
      Yazılım Geliştirme Stajyeri Aranan Nitelikler:
      TypeScript, React, C#, SQL Server, Git, GitHub, Docker ve Kubernetes bilgisi.
    `;

    const extracted = extractKeywordsFromJob(jd);
    expect(extracted).toContain("TypeScript");
    expect(extracted).toContain("React");
    expect(extracted).toContain("C#");
    expect(extracted).toContain("SQL Server");
    expect(extracted).toContain("Docker");

    const before = analyzeAts(mtalProfile, jd);
    expect(before.hasJobDescription).toBe(true);
    expect(before.overallScore).toBeGreaterThanOrEqual(50);
    expect(before.overallScore).toBeLessThanOrEqual(100);
    expect(before.matchedKeywords).toContain("TypeScript");
    expect(before.matchedKeywords).toContain("C#");
    expect(before.missingKeywords).toContain("Docker");
    expect(before.missingKeywords).toContain("Kubernetes");

    // Eksik becerileri ekleyince skorun yükseldiğini doğrula
    const boosted = {
      ...mtalProfile,
      skills: [
        ...mtalProfile.skills,
        { id: "extra", category: "Bulut", items: ["Docker", "Kubernetes"] },
      ],
    };
    const after = analyzeAts(boosted, jd);
    expect(after.keywordMatchScore).toBeGreaterThan(before.keywordMatchScore);
    expect(after.overallScore).toBeGreaterThan(before.overallScore);
    expect(after.missingKeywords).not.toContain("Docker");
  });

  it("ölçülebilir sayısal etki ve güçlü eylem fiili içermeyen zayıf maddeleri yakalar", () => {
    const [, swProfile] = createSampleProfiles();
    const weakened = {
      ...swProfile,
      experience: [
        {
          ...swProfile.experience[0],
          bullets: ["Çeşitli görevlerde yer aldım ve destek oldum."],
        },
      ],
    };

    const result = analyzeAts(weakened, "");
    expect(result.weakBullets.length).toBeGreaterThanOrEqual(1);
    expect(result.weakBullets[0].text).toContain("destek oldum");
  });

  it("eksik iletişim bilgilerini kontrol listesinde raporlar", () => {
    const [mtalProfile] = createSampleProfiles();
    const noContact = {
      ...mtalProfile,
      personal: {
        ...mtalProfile.personal,
        email: "gecersiz-eposta",
        phone: "123",
        location: "",
      },
    };
    const result = analyzeAts(noContact, "");
    expect(result.contactScore).toBeLessThan(50);
    const contactCheck = result.checklist.find((c) => c.id === "contact");
    expect(contactCheck?.status).toBe("fail");
  });
});

describe("Bölüm sıralama ve gizleme", () => {
  it("bölümleri sürükleme / taşıma indeksine göre güvenli biçimde yeniden sıralar", () => {
    const [profile] = createSampleProfiles();
    const originalOrder = profile.sections.map((s) => s.id);

    const moved = reorderSections(profile.sections, 0, 2);
    expect(moved[2].id).toBe(originalOrder[0]);
    expect(moved[0].id).toBe(originalOrder[1]);
    expect(moved).toHaveLength(profile.sections.length);

    // Sınır dışı indekslerde dizi bozulmamalı
    expect(reorderSections(profile.sections, -1, 2)).toBe(profile.sections);
    expect(reorderSections(profile.sections, 0, 99)).toBe(profile.sections);
  });

  it("bölüm görünürlüğünü açıp kapatır ve gizlenen bölümü Markdown çıktısından hariç tutar", () => {
    const [profile] = createSampleProfiles();
    const hiddenProjects = {
      ...profile,
      sections: toggleSectionVisibility(profile.sections, "projects"),
    };

    const projectConfig = hiddenProjects.sections.find((s) => s.id === "projects");
    expect(projectConfig?.visible).toBe(false);

    const md = exportDocumentToMarkdown(hiddenProjects);
    expect(md).not.toContain(`## ${CV_LABELS.tr.sections.projects}`);
    expect(md).toContain(`## ${CV_LABELS.tr.sections.education}`);
  });
});

describe("TR–EN etiket dönüşümü", () => {
  it("tüm CV bölüm başlıklarını Türkçe ve İngilizce arasında eksiksiz dönüştürür", () => {
    expect(getSectionLabel("experience", "tr")).toBe("Deneyim ve Staj");
    expect(getSectionLabel("experience", "en")).toBe("Experience & Internships");
    expect(getSectionLabel("projects", "tr")).toBe("Projeler ve Açık Kaynak");
    expect(getSectionLabel("projects", "en")).toBe("Projects & Open Source");
    expect(getSectionLabel("mtal", "en")).toBe("Vocational Internship & Workshop Profile");
  });

  it("Markdown dışa aktarımı seçili CV diline (TR/EN) göre başlık üretir", () => {
    const [profile] = createSampleProfiles();
    const trMd = exportDocumentToMarkdown({ ...profile, language: "tr" });
    const enMd = exportDocumentToMarkdown({ ...profile, language: "en" });

    expect(trMd).toContain("## Eğitim");
    expect(trMd).toContain("## Ön Yazı");
    expect(enMd).toContain("## Education");
    expect(enMd).toContain("## Cover Letter");
  });
});

describe("JSON yedek round-trip ve çoklu varyant", () => {
  it("tam çalışma alanını JSON olarak dışa aktarıp kayıpsız geri yükler", () => {
    const workspace = createInitialWorkspace();
    const variant = duplicateProfile(workspace.profiles[0], "İngilizce Yazılım Stajı CV");
    variant.language = "en";
    variant.density = "compact";
    workspace.profiles.push(variant);
    workspace.activeId = variant.id;

    const json = serializeWorkspaceJson(workspace);
    const restored = parseWorkspaceJson(json);

    expect(restored.version).toBe(1);
    expect(restored.activeId).toBe(variant.id);
    expect(restored.profiles).toHaveLength(workspace.profiles.length);

    const restoredVariant = restored.profiles.find((p) => p.id === variant.id);
    expect(restoredVariant?.name).toBe("İngilizce Yazılım Stajı CV");
    expect(restoredVariant?.language).toBe("en");
    expect(restoredVariant?.density).toBe("compact");
    expect(restoredVariant?.personal.fullName).toBe(variant.personal.fullName);
    expect(restoredVariant?.coverLetter.subject).toBe(variant.coverLetter.subject);
  });

  it("tek CVDocument JSON dosyasını da geçerli çalışma alanı olarak içe aktarır ve bozuk JSON'u reddeder", () => {
    const [sample] = createSampleProfiles();
    const singleRestored = parseWorkspaceJson(JSON.stringify(sample));
    expect(singleRestored.activeId).toBe(sample.id);
    expect(() => parseWorkspaceJson('{"invalid": true}')).toThrow();
  });
});

describe("Vektörel QR ve OpenRouter ücretsiz istem yardımcıları", () => {
  it("geçerli kare QR matrisi ve SVG path çıktısı üretir", () => {
    const matrix = generateQrMatrix("https://github.com/BozkirAI");
    expect(matrix.length).toBeGreaterThanOrEqual(21);
    expect(matrix.length).toBe(matrix[0].length);
    const path = qrMatrixToPath(matrix);
    expect(path.startsWith("M")).toBe(true);
    expect(path.length).toBeGreaterThan(200);
  });

  it("OpenRouter ücretsiz model önayarlarını ve anahtarsız istem şablonlarını sağlar", () => {
    const ids = DEFAULT_FREE_MODELS.map((m) => m.id);
    expect(ids).toContain("openrouter/free");
    expect(ids).toContain("nvidia/nemotron-3-ultra-550b-a55b:free");
    expect(ids).toContain("google/gemma-4-31b-it:free");
    expect(ids).toContain("google/gemma-4-26b-a4b-it:free");
    expect(ids).toContain("nvidia/nemotron-3.5-lightning:free");

    const [profile] = createSampleProfiles();
    expect(buildRewriteBulletPrompt("Ağ kurdum", "Bilişim", "tr")).toContain("ATS");
    expect(buildCoverLetterPrompt(profile, "React Stajyeri")).toContain(profile.personal.fullName);
  });
});
