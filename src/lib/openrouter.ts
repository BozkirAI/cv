import type { CVDocument } from "../types/cv";
import { extractDocumentPlainText } from "./ats";

export interface OpenRouterModelOption {
  id: string;
  label: string;
  badge: string;
}

export const DEFAULT_FREE_MODELS: OpenRouterModelOption[] = [
  { id: "openrouter/free", label: "OpenRouter Otomatik Ücretsiz Yönlendirici", badge: "Varsayılan" },
  { id: "nvidia/nemotron-3-ultra-550b-a55b:free", label: "NVIDIA Nemotron 3 Ultra 550B (Free)", badge: "Ücretsiz" },
  { id: "google/gemma-4-31b-it:free", label: "Google Gemma 4 31B IT (Free)", badge: "Ücretsiz" },
  { id: "google/gemma-4-26b-a4b-it:free", label: "Google Gemma 4 26B A4B IT (Free)", badge: "Ücretsiz" },
  { id: "nvidia/nemotron-3.5-lightning:free", label: "NVIDIA Nemotron 3.5 Lightning (Free)", badge: "Ücretsiz" },
];

export async function fetchLiveFreeModels(): Promise<OpenRouterModelOption[]> {
  const res = await fetch("https://openrouter.ai/api/v1/models", {
    headers: { Accept: "application/json" },
  });
  if (!res.ok) {
    throw new Error(`OpenRouter model listesi alınamadı (HTTP ${res.status}).`);
  }
  const json = (await res.json()) as {
    data?: Array<{ id?: string; name?: string; pricing?: { prompt?: string; completion?: string } }>;
  };

  const liveFree: OpenRouterModelOption[] = [];
  const seen = new Set(DEFAULT_FREE_MODELS.map((m) => m.id));

  for (const item of json.data ?? []) {
    if (!item.id) continue;
    const isFree =
      item.id.endsWith(":free") ||
      (item.pricing?.prompt === "0" && item.pricing?.completion === "0");
    if (isFree && !seen.has(item.id)) {
      seen.add(item.id);
      liveFree.push({
        id: item.id,
        label: item.name || item.id,
        badge: "Canlı Ücretsiz",
      });
    }
  }

  return [...DEFAULT_FREE_MODELS, ...liveFree.slice(0, 20)];
}

export function buildRewriteBulletPrompt(rawBullet: string, roleContext: string, lang: "tr" | "en"): string {
  if (lang === "en") {
    return [
      "You are an expert ATS resume editor.",
      `Target role context: ${roleContext || "General professional / internship"}`,
      `Raw bullet: "${rawBullet}"`,
      "Rewrite this into 3 crisp, ATS-friendly resume bullet alternatives.",
      "Rules: start each with a strong action verb, preserve facts without fabricating numbers (use [X%] placeholder only if a metric is missing), keep each bullet under 26 words, plain text bullets only.",
    ].join("\n");
  }
  return [
    "Sen ATS uyumlu özgeçmiş düzenleme uzmanısın.",
    `Hedef rol bağlamı: ${roleContext || "Genel profesyonel / staj başvurusu"}`,
    `Ham cümle: "${rawBullet}"`,
    "Bu cümleyi güçlü Türkçe eylem fiilleriyle başlayan, ATS dostu 3 alternatif özgeçmiş maddesi olarak yeniden yaz.",
    "Kurallar: Gerçek dışı sayı uydurma (eksik metrik için gerekirse [%X] yer tutucusu öner), her maddeyi 25 kelimenin altında tut, sade ve somut dil kullan, yalnızca madde listesi döndür.",
  ].join("\n");
}

export function buildCoverLetterPrompt(doc: CVDocument, jobDescription: string): string {
  const cvSummary = extractDocumentPlainText(doc).slice(0, 2400);
  if (doc.language === "en") {
    return [
      "Draft a concise, tailored 3-paragraph ATS-friendly cover letter in English.",
      `Candidate: ${doc.personal.fullName} — ${doc.personal.title}`,
      `Target Company: ${doc.coverLetter.companyName || "Target Company"}`,
      `Job Posting:\n${jobDescription || "General application matching the candidate profile."}`,
      `Candidate Resume Context:\n${cvSummary}`,
      "Return ONLY the 3 body paragraphs separated by blank lines. No salutation or sign-off, no clichés.",
    ].join("\n\n");
  }
  return [
    "Aşağıdaki özgeçmiş ve iş/staj ilanına özel, abartısız ve somut 3 paragraflık Türkçe Ön Yazı (Cover Letter) taslağı yaz.",
    `Aday: ${doc.personal.fullName} — ${doc.personal.title}`,
    `Hedef Kurum: ${doc.coverLetter.companyName || "Hedef Kurum"}`,
    `İlan Metni:\n${jobDescription || "Aday profiline uygun genel staj veya iş başvurusu."}`,
    `Aday Özgeçmiş Özeti:\n${cvSummary}`,
    "Yalnızca 3 gövde paragrafını boş satırlarla ayırarak döndür. Hitap veya kapanış cümlesi ekleme, klişe ifadeler kullanma.",
  ].join("\n\n");
}

export async function runOpenRouterCompletion(params: {
  apiKey: string;
  model: string;
  prompt: string;
}): Promise<string> {
  const key = params.apiKey.trim();
  if (!key) {
    throw new Error("OpenRouter API anahtarı girilmedi. Anahtarsız kullanım için 'İstemi Kopyala' düğmesini kullanabilirsiniz.");
  }

  const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "https://cv.bozkiredu.org",
      "X-Title": "KonPLR — BozkırEdu CV Stüdyosu",
    },
    body: JSON.stringify({
      model: params.model || "openrouter/free",
      messages: [
        {
          role: "user",
          content: params.prompt,
        },
      ],
      temperature: 0.4,
      max_tokens: 700,
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`OpenRouter isteği başarısız oldu (HTTP ${res.status}): ${errText.slice(0, 140)}`);
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };

  const content = data.choices?.[0]?.message?.content?.trim();
  if (!content) {
    throw new Error("Model boş yanıt döndürdü. Farklı bir ücretsiz model seçip tekrar deneyin.");
  }
  return content;
}
