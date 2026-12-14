import type { AtsAnalysisResult, AtsCheckItem, CVDocument, WeakBulletFinding } from "../types/cv";

const STOP_WORDS = new Set([
  // Turkish
  "ve", "veya", "ile", "icin", "için", "bir", "bu", "su", "şu", "o", "da", "de",
  "ki", "mi", "mu", "mı", "mü", "olarak", "uzere", "üzere", "gibi", "kadar", "daha",
  "en", "cok", "çok", "az", "her", "tum", "tüm", "olan", "olmak", "etmek", "yapmak",
  "alaninda", "alanında", "konusunda", "sahip", "tercihen", "ekip", "takim", "takım",
  "calisma", "çalışma", "calisacak", "çalışacak", "adaylar", "aranmaktadir", "aranmaktadır",
  "basvuru", "başvuru", "gorev", "görev", "sorumluluk", "nitelikler", "genel", "is", "iş",
  "ilan", "pozisyon", "sirket", "şirket", "kurum", "yillik", "yıllık", "enaz", "yeni",
  "iyi", "derecede", "bilgisi", "deneyimli", "deneyim", "mezun", "universite", "üniversite",
  "lisans", "lise", "ogrenci", "öğrenci", "staj", "stajyer", "aktif", "uyumlu", "yuksek",
  // English
  "the", "and", "for", "with", "that", "this", "from", "are", "was", "were", "will",
  "your", "our", "you", "have", "has", "had", "not", "but", "can", "all", "any", "into",
  "about", "more", "than", "other", "such", "their", "they", "them", "been", "being",
  "work", "working", "team", "role", "position", "company", "experience", "years",
  "strong", "good", "skills", "ability", "knowledge", "preferred", "required", "must",
  "looking", "join", "who", "what", "when", "where", "how", "using", "across", "within",
]);

// Curated technical, vocational (MTAL), engineering, finance/accounting & healthcare skills
const KNOWN_PHRASES: string[] = [
  "TypeScript", "JavaScript", "React", "Next.js", "Vue", "Angular", "Svelte", "Node.js",
  "Express", "NestJS", "HTML5", "CSS3", "Tailwind CSS", "Bootstrap", "SASS",
  "Python", "Django", "FastAPI", "Flask", "C#", ".NET", "ASP.NET", "Java", "Spring Boot",
  "C++", "Go", "Rust", "PHP", "Laravel", "Kotlin", "Swift", "Flutter", "React Native",
  "SQL", "SQL Server", "T-SQL", "PostgreSQL", "MySQL", "SQLite", "MongoDB", "Redis",
  "REST API", "GraphQL", "WebSocket", "Docker", "Kubernetes", "Linux", "Git", "GitHub",
  "GitHub Actions", "CI/CD", "AWS", "Azure", "Cloudflare Workers", "Firebase", "Supabase",
  "Vitest", "Jest", "Playwright", "Cypress", "Figma", "UI/UX", "WCAG", "Accessibility",
  "PWA", "SEO", "Core Web Vitals", "Cisco Packet Tracer", "Wireshark", "TCP/IP", "IPv4",
  "Active Directory", "Arduino", "Raspberry Pi", "Mikrodenetleyici", "Donanım Bakım",
  "Logo Tiger", "SAP FI", "SAP", "Mikro", "ETA", "Excel", "Power Query", "Power BI",
  "Pivot", "e-Fatura", "e-Defter", "e-Arşiv", "SGK", "MEDULA", "HBYS", "Bordro",
  "Tek Düzen Hesap Planı", "KDV", "Muhtasar", "Maliyet Analizi", "Nakit Akışı",
  "İç Denetim", "SMMM", "İSG", "Agile", "Scrum", "Jira", "Notion", "AutoCAD",
  "SolidWorks", "Blender", "Unity", "Photoshop", "Illustrator", "Veri Analizi",
  "Makine Öğrenmesi", "Yapay Zeka", "Siber Güvenlik", "Ağ Yönetimi", "Dokümantasyon",
];

const STRONG_ACTION_VERBS = [
  // Turkish past/active impact verbs
  "geliştirdim", "tasarladım", "kurdum", "yönettim", "azalttım", "artırdım", "kısalttım",
  "indirdim", "düşürdüm", "iyileştirdim", "otomatikleştirdim", "yayınladım", "oluşturdum",
  "optimize", "sağladım", "yürüttüm", "tamamladım", "giderdim", "standartlaştırdım",
  "entegre", "dijitalleştirdim", "analiz", "raporladım", "hızlandırdım", "öncülük",
  "liderlik", "ürettim", "çözdüm", "yazdım", "hazırladım", "başlattım", "uyguladım",
  // English strong action verbs
  "built", "designed", "developed", "engineered", "launched", "led", "reduced", "increased",
  "improved", "automated", "migrated", "optimized", "architected", "delivered", "created",
  "implemented", "managed", "resolved", "streamlined", "spearheaded", "shipped", "cut",
];

export function normalizeTr(input: string): string {
  return input
    .replace(/İ/g, "i")
    .replace(/I/g, "ı")
    .toLowerCase()
    .replace(/ı/g, "i")
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ş/g, "s")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c");
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function containsKeyword(normalizedText: string, keyword: string): boolean {
  const normKey = normalizeTr(keyword).trim();
  if (!normKey) return false;
  // Special handling for symbols like C#, C++, .NET, CI/CD
  if (/[#+.\/]/.test(normKey)) {
    const pattern = new RegExp(`(^|[^a-z0-9])${escapeRegex(normKey)}([^a-z0-9]|$)`, "i");
    return pattern.test(normalizedText);
  }
  const pattern = new RegExp(`(^|[^a-z0-9])${escapeRegex(normKey)}([^a-z0-9]|$)`, "i");
  return pattern.test(normalizedText);
}

export function extractDocumentPlainText(doc: CVDocument): string {
  const parts: string[] = [
    doc.personal.fullName,
    doc.personal.title,
    doc.personal.mtalField,
    doc.personal.mtalBranch,
    doc.personal.mtalWorkshopSkills,
    doc.summary,
    ...doc.experience.flatMap((e) => [e.role, e.company, ...e.bullets]),
    ...doc.education.flatMap((e) => [e.school, e.degree, e.field, e.highlights]),
    ...doc.projects.flatMap((p) => [p.name, p.role, ...p.techStack, ...p.bullets]),
    ...doc.skills.flatMap((s) => [s.category, ...s.items]),
    ...doc.certificates.flatMap((c) => [c.name, c.issuer]),
    ...doc.languages.flatMap((l) => [l.name, l.level]),
  ];
  return parts.filter(Boolean).join(" \n ");
}

export function extractKeywordsFromJob(jobDescription: string): string[] {
  if (!jobDescription.trim()) return [];
  const normJd = normalizeTr(jobDescription);
  const found: string[] = [];
  const seen = new Set<string>();

  // 1. Match curated multi-word & symbol phrases first
  for (const phrase of KNOWN_PHRASES) {
    if (containsKeyword(normJd, phrase)) {
      const k = normalizeTr(phrase);
      if (!seen.has(k)) {
        seen.add(k);
        found.push(phrase);
      }
    }
  }

  // 2. Extract frequent domain words from job description (filtering stop words)
  const rawTokens = jobDescription.match(/[A-Za-zÇĞİÖŞÜçğıöşü0-9+#./-]{2,}/g) ?? [];
  const freq = new Map<string, { display: string; count: number }>();

  for (const raw of rawTokens) {
    const cleaned = raw.replace(/^[.,;:()\-/]+|[.,;:()\-/]+$/g, "");
    if (cleaned.length < 3 || /^\d+$/.test(cleaned)) continue;
    const norm = normalizeTr(cleaned);
    if (STOP_WORDS.has(norm) || seen.has(norm)) continue;
    const prev = freq.get(norm);
    if (prev) {
      prev.count += 1;
    } else {
      freq.set(norm, { display: cleaned, count: 1 });
    }
  }

  const ranked = [...freq.entries()]
    .filter(([, v]) => v.count >= 2 || /^[A-ZÇĞİÖŞÜ]{2,}$/.test(v.display) || /[A-Z]/.test(v.display.slice(1)))
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, Math.max(0, 18 - found.length));

  for (const [norm, entry] of ranked) {
    if (!seen.has(norm)) {
      seen.add(norm);
      found.push(entry.display);
    }
  }

  return found.slice(0, 20);
}

function hasMeasurableMetric(bullet: string): boolean {
  return /(%|₺|\$|€|\b\d+([.,]\d+)?\s*(x|kat|ms|sn|saniye|gün|gun|saat|hafta|ay|yıl|yil|kişi|kisi|müşteri|musteri|öğrenci|ogrenci|proje|ekran|kitap|satır|satir|istek|k\+|m\+|\+))/i.test(
    bullet
  ) || /\b\d+[.,]?\d*\s*%/i.test(bullet) || /\b\d{2,}\b/.test(bullet);
}

function hasStrongActionVerb(bullet: string): boolean {
  const norm = normalizeTr(bullet);
  return STRONG_ACTION_VERBS.some((verb) => norm.includes(normalizeTr(verb)));
}

export function analyzeAts(doc: CVDocument, jobDescription: string): AtsAnalysisResult {
  const plainText = extractDocumentPlainText(doc);
  const normCv = normalizeTr(plainText);
  const wordCount = plainText.trim() ? plainText.trim().split(/\s+/).length : 0;

  const hasJobDescription = jobDescription.trim().length >= 20;
  const extractedKeywords = hasJobDescription ? extractKeywordsFromJob(jobDescription) : [];

  const matchedKeywords: string[] = [];
  const missingKeywords: string[] = [];

  for (const kw of extractedKeywords) {
    if (containsKeyword(normCv, kw)) {
      matchedKeywords.push(kw);
    } else {
      missingKeywords.push(kw);
    }
  }

  // Keyword match score (0–100)
  let keywordMatchScore = 100;
  if (hasJobDescription) {
    keywordMatchScore =
      extractedKeywords.length > 0
        ? Math.round((matchedKeywords.length / extractedKeywords.length) * 100)
        : 75;
  } else {
    // Baseline richness when no JD pasted yet
    const totalSkills = doc.skills.reduce((sum, g) => sum + g.items.length, 0);
    keywordMatchScore = Math.min(100, Math.round(45 + totalSkills * 3.5));
  }

  // Inspect all experience & project bullets for weak phrasing / missing metrics
  const weakBullets: WeakBulletFinding[] = [];
  let totalBullets = 0;
  let strongBullets = 0;

  for (const exp of doc.experience) {
    exp.bullets.forEach((b, idx) => {
      const trimmed = b.trim();
      if (!trimmed) return;
      totalBullets++;
      const hasMetric = hasMeasurableMetric(trimmed);
      const hasVerb = hasStrongActionVerb(trimmed);
      if (hasMetric && hasVerb) {
        strongBullets++;
      } else if (hasMetric || hasVerb) {
        strongBullets += 0.6;
        if (!hasMetric) {
          weakBullets.push({
            section: "experience",
            itemId: exp.id,
            itemTitle: `${exp.role} — ${exp.company}`,
            bulletIndex: idx,
            text: trimmed,
            reason: "Ölçülebilir sayısal etki (%, süre, adet veya hız kazanımı) ekleyin.",
          });
        }
      } else {
        weakBullets.push({
          section: "experience",
          itemId: exp.id,
          itemTitle: `${exp.role} — ${exp.company}`,
          bulletIndex: idx,
          text: trimmed,
          reason: "Güçlü eylem fiili ve ölçülebilir sonuç (%, sayı, süre) eksik.",
        });
      }
    });
  }

  for (const proj of doc.projects) {
    proj.bullets.forEach((b, idx) => {
      const trimmed = b.trim();
      if (!trimmed) return;
      totalBullets++;
      const hasMetric = hasMeasurableMetric(trimmed);
      const hasVerb = hasStrongActionVerb(trimmed);
      if (hasMetric && hasVerb) {
        strongBullets++;
      } else if (hasMetric || hasVerb) {
        strongBullets += 0.65;
        if (!hasMetric) {
          weakBullets.push({
            section: "projects",
            itemId: proj.id,
            itemTitle: proj.name,
            bulletIndex: idx,
            text: trimmed,
            reason: "Projeye sayısal kapsam (kullanıcı, hız, test kapsamı veya veri boyutu) ekleyin.",
          });
        }
      } else {
        weakBullets.push({
          section: "projects",
          itemId: proj.id,
          itemTitle: proj.name,
          bulletIndex: idx,
          text: trimmed,
          reason: "Ne yaptığınızı güçlü bir eylem fiili ve somut sonuçla ifade edin.",
        });
      }
    });
  }

  const impactScore =
    totalBullets > 0 ? Math.min(100, Math.round((strongBullets / totalBullets) * 100)) : 40;

  // Contact completeness (0–100)
  const hasName = Boolean(doc.personal.fullName.trim());
  const hasEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(doc.personal.email.trim());
  const hasPhone = doc.personal.phone.replace(/\D/g, "").length >= 10;
  const hasLocation = Boolean(doc.personal.location.trim());
  const hasProfileLink = Boolean(
    doc.personal.linkedin.trim() || doc.personal.github.trim() || doc.personal.website.trim()
  );

  const contactScore =
    (hasName ? 25 : 0) +
    (hasEmail ? 25 : 0) +
    (hasPhone ? 20 : 0) +
    (hasLocation ? 15 : 0) +
    (hasProfileLink ? 15 : 0);

  // Structure & single-page density balance (0–100)
  const visibleSections = doc.sections.filter((s) => s.visible).length;
  const estimatedPageFill = Math.round((wordCount / 460) * 100);
  let structureScore = 100;
  if (wordCount < 120) structureScore -= 30;
  else if (wordCount > 680) structureScore -= 20;
  if (visibleSections < 4) structureScore -= 20;
  if (!doc.summary.trim()) structureScore -= 10;
  structureScore = Math.max(25, Math.min(100, structureScore));

  // Weighted overall ATS score
  const overallScore = Math.round(
    hasJobDescription
      ? keywordMatchScore * 0.45 + impactScore * 0.25 + contactScore * 0.15 + structureScore * 0.15
      : impactScore * 0.35 + contactScore * 0.25 + structureScore * 0.25 + keywordMatchScore * 0.15
  );

  const missingContacts: string[] = [];
  if (!hasEmail) missingContacts.push("geçerli e-posta");
  if (!hasPhone) missingContacts.push("telefon");
  if (!hasLocation) missingContacts.push("şehir/konum");
  if (!hasProfileLink) missingContacts.push("LinkedIn/GitHub");

  const checklist: AtsCheckItem[] = [
    {
      id: "contact",
      status: missingContacts.length === 0 ? "pass" : missingContacts.length <= 1 ? "warn" : "fail",
      label: "İletişim ve Profil Bağlantıları",
      detail:
        missingContacts.length === 0
          ? "E-posta, telefon, konum ve profil bağlantıları eksiksiz ve tıklanabilir."
          : `Eksik alanlar: ${missingContacts.join(", ")}.`,
    },
    {
      id: "keywords",
      status: !hasJobDescription
        ? "warn"
        : keywordMatchScore >= 70
          ? "pass"
          : keywordMatchScore >= 45
            ? "warn"
            : "fail",
      label: "İlan Anahtar Kelime Eşleşmesi",
      detail: hasJobDescription
        ? `${extractedKeywords.length} teknik/alan teriminden ${matchedKeywords.length} tanesi özgeçmişinizde yer alıyor (%${keywordMatchScore}).`
        : "İlan eşleşme röntgenini çalıştırmak için aşağıya iş veya staj ilan metnini yapıştırın.",
    },
    {
      id: "impact",
      status: impactScore >= 75 ? "pass" : impactScore >= 50 ? "warn" : "fail",
      label: "Ölçülebilir Sayısal Etki ve Eylem Fiilleri",
      detail:
        weakBullets.length === 0
          ? "Deneyim ve proje maddeleriniz güçlü eylem fiilleri ve somut metriklerle destekleniyor."
          : `${weakBullets.length} maddede sayısal etki (%, süre, adet) veya güçlü fiil eksik.`,
    },
    {
      id: "density",
      status: wordCount >= 180 && wordCount <= 580 ? "pass" : "warn",
      label: "Tek Sayfa A4 Yoğunluk Dengesi",
      detail:
        wordCount < 180
          ? `Toplam ${wordCount} kelime: sayfa boş kalabilir, proje ve beceri detaylarını artırın.`
          : wordCount > 580
            ? `Toplam ${wordCount} kelime: 1 A4 sayfasını aşma riski var; Sıkışık yoğunluk veya Tek Sayfaya Sığdır kullanın.`
            : `Toplam ${wordCount} kelime: tek sayfa A4 için ideal okuma yoğunluğu.`,
    },
    {
      id: "vector-ats",
      status: "pass",
      label: "ATS Makine Okunabilirliği (Vektörel Metin)",
      detail: "Çıktı resim değil gerçek seçilebilir vektörel metin ve standart başlık hiyerarşisiyle üretilir.",
    },
  ];

  return {
    overallScore,
    keywordMatchScore,
    impactScore,
    contactScore,
    structureScore,
    hasJobDescription,
    extractedKeywords,
    matchedKeywords,
    missingKeywords,
    weakBullets,
    checklist,
    wordCount,
    estimatedPageFill,
  };
}
