import { useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Plus,
  ScanSearch,
  Sparkles,
  XCircle,
} from "lucide-react";
import type { CVDocument } from "../../types/cv";
import { analyzeAts } from "../../lib/ats";

const SAMPLE_JOB_POSTING = `Yazılım Geliştirme Stajyeri / Junior Frontend Geliştirici
Aranan Nitelikler:
- TypeScript, React, HTML5, CSS3 ve Tailwind CSS ile modern arayüz geliştirme bilgisi
- SQL Server veya PostgreSQL temel veri tabanı sorgulama deneyimi
- Git ve GitHub sürüm kontrol süreçlerine hakimiyet
- REST API entegrasyonu, hata ayıklama, dokümantasyon ve takım çalışması
- Artı puan: PWA, Vitest, Docker veya C#/.NET proje deneyimi`;

interface AtsAnalyzerPanelProps {
  doc: CVDocument;
  jobDescription: string;
  onJobDescriptionChange: (val: string) => void;
  onAddMissingSkill: (skill: string) => void;
  onOpenAiRewrite: (bulletText: string, roleContext: string) => void;
  animationsEnabled: boolean;
}

export function AtsAnalyzerPanel({
  doc,
  jobDescription,
  onJobDescriptionChange,
  onAddMissingSkill,
  onOpenAiRewrite,
  animationsEnabled,
}: AtsAnalyzerPanelProps) {
  const reduced = useReducedMotion();
  const useMotion = animationsEnabled && !reduced;

  const result = useMemo(() => analyzeAts(doc, jobDescription), [doc, jobDescription]);

  // Tabular-nums odometer count-up to target ATS score
  const [displayScore, setDisplayScore] = useState(result.overallScore);
  const [scanRunId, setScanRunId] = useState(0);

  useEffect(() => {
    if (!useMotion) {
      setDisplayScore(result.overallScore);
      return;
    }
    const startVal = displayScore;
    const target = result.overallScore;
    if (startVal === target) return;

    const startTime = performance.now();
    const duration = 560;
    let rafId = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      // Smooth spring-out curve
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplayScore(Math.round(startVal + (target - startVal) * eased));
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result.overallScore, useMotion]);

  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - result.overallScore / 100);

  const ringColor =
    result.overallScore >= 80
      ? "var(--success-ink)"
      : result.overallScore >= 55
        ? "var(--copper-accent)"
        : "var(--danger-ink)";

  return (
    <div className="space-y-4">
      <div className="surface-card p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-[var(--ink-primary)]">
              Yerel ATS Uyumluluk ve İlan Eşleşme Röntgeni
            </h2>
            <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
              %100 çevrimdışı Türkçe/İngilizce analiz motoru. Hiçbir metin dış sunucuya gönderilmez.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              onJobDescriptionChange(SAMPLE_JOB_POSTING);
              setScanRunId((n) => n + 1);
            }}
            className="btn-subtle pressable inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold"
          >
            <ScanSearch className="h-3.5 w-3.5" aria-hidden="true" />
            Örnek İlan Yapıştır
          </button>
        </div>

        <label className="mt-3 block">
          <span className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]">
            Başvuracağınız iş veya staj ilanının metni
          </span>
          <textarea
            rows={5}
            value={jobDescription}
            onChange={(e) => {
              onJobDescriptionChange(e.target.value);
              setScanRunId((n) => n + 1);
            }}
            placeholder="İlandaki aranan nitelikler, teknik beceriler ve görev tanımını buraya yapıştırın…"
            className="studio-input resize-y font-sans text-xs leading-relaxed"
          />
        </label>
      </div>

      {/* 100-point circular SVG score ring + odometer + breakdown */}
      <div className="surface-card flex flex-wrap items-center gap-4 p-4">
        <div className="relative mx-auto flex h-28 w-28 shrink-0 items-center justify-center">
          <svg width="112" height="112" viewBox="0 0 112 112" className="-rotate-90" aria-hidden="true">
            <circle
              cx="56"
              cy="56"
              r={radius}
              fill="none"
              stroke="var(--border-hairline)"
              strokeWidth="8"
            />
            <motion.circle
              cx="56"
              cy="56"
              r={radius}
              fill="none"
              stroke={ringColor}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={useMotion ? { strokeDashoffset: circumference } : false}
              animate={{ strokeDashoffset: dashOffset }}
              transition={
                useMotion
                  ? { type: "spring", duration: 0.75, bounce: 0 }
                  : { duration: 0 }
              }
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span
              className="font-mono-code tabular-nums text-2xl font-extrabold leading-none"
              style={{ color: ringColor }}
              data-testid="ats-score-value"
            >
              {displayScore}
            </span>
            <span className="mt-0.5 text-[10px] font-semibold text-[var(--ink-muted)]">/ 100 ATS</span>
          </div>
        </div>

        <div className="grid min-w-[210px] flex-1 grid-cols-2 gap-2 text-xs">
          <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-2.5">
            <div className="text-[11px] text-[var(--ink-muted)]">Anahtar Kelime</div>
            <div className="font-mono-code tabular-nums mt-0.5 text-base font-bold">
              %{result.keywordMatchScore}
            </div>
          </div>
          <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-2.5">
            <div className="text-[11px] text-[var(--ink-muted)]">Sayısal Etki</div>
            <div className="font-mono-code tabular-nums mt-0.5 text-base font-bold">
              %{result.impactScore}
            </div>
          </div>
          <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-2.5">
            <div className="text-[11px] text-[var(--ink-muted)]">İletişim Tamlığı</div>
            <div className="font-mono-code tabular-nums mt-0.5 text-base font-bold">
              %{result.contactScore}
            </div>
          </div>
          <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-2.5">
            <div className="text-[11px] text-[var(--ink-muted)]">Kelime / Yoğunluk</div>
            <div className="font-mono-code tabular-nums mt-0.5 text-base font-bold">
              {result.wordCount} klm
            </div>
          </div>
        </div>
      </div>

      {/* Matched & missing keywords with 30ms staggered green check badges */}
      {result.hasJobDescription && (
        <div className="surface-card space-y-3 p-4">
          <div>
            <h3 className="text-xs font-bold text-[var(--ink-primary)]">
              Eşleşen Anahtar Beceriler ({result.matchedKeywords.length})
            </h3>
            {result.matchedKeywords.length > 0 ? (
              <div key={`matched-${scanRunId}`} className="mt-2 flex flex-wrap gap-1.5">
                {result.matchedKeywords.map((kw, index) => (
                  <motion.span
                    key={kw}
                    initial={useMotion ? { opacity: 0, scale: 0.9 } : false}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={
                      useMotion
                        ? { delay: index * 0.03, duration: 0.22, ease: [0.23, 1, 0.32, 1] }
                        : { duration: 0 }
                    }
                    className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold"
                    style={{
                      backgroundColor: "var(--success-soft)",
                      color: "var(--success-ink)",
                    }}
                  >
                    <Check className="h-3 w-3 shrink-0" aria-hidden="true" />
                    {kw}
                  </motion.span>
                ))}
              </div>
            ) : (
              <p className="mt-1 text-xs text-[var(--ink-muted)]">
                Henüz ilanla eşleşen anahtar beceri bulunmadı.
              </p>
            )}
          </div>

          <div className="border-t border-[var(--border-hairline)] pt-3">
            <h3 className="text-xs font-bold text-[var(--ink-primary)]">
              İlanda Olup CV&apos;de Eksik Kalan Terimler ({result.missingKeywords.length})
            </h3>
            {result.missingKeywords.length > 0 ? (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {result.missingKeywords.map((kw) => (
                  <button
                    key={kw}
                    type="button"
                    onClick={() => onAddMissingSkill(kw)}
                    className="pressable inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-semibold"
                    style={{
                      borderColor: "var(--copper-accent)",
                      backgroundColor: "var(--copper-soft)",
                      color: "var(--copper-accent)",
                    }}
                    title={`"${kw}" becerisini Teknik Beceriler bölümüne ekle`}
                  >
                    <Plus className="h-3 w-3 shrink-0" aria-hidden="true" />
                    {kw}
                  </button>
                ))}
              </div>
            ) : (
              <p className="mt-1 text-xs" style={{ color: "var(--success-ink)" }}>
                İlandaki tüm öne çıkan anahtar terimler özgeçmişinizde yer alıyor.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Checklist */}
      <div className="surface-card p-4">
        <h3 className="mb-2.5 text-xs font-bold text-[var(--ink-primary)]">ATS Kontrol Listesi</h3>
        <ul className="space-y-2">
          {result.checklist.map((item) => (
            <li
              key={item.id}
              className="flex items-start gap-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-2.5 text-xs"
            >
              {item.status === "pass" ? (
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0"
                  style={{ color: "var(--success-ink)" }}
                  aria-hidden="true"
                />
              ) : item.status === "warn" ? (
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0"
                  style={{ color: "var(--copper-accent)" }}
                  aria-hidden="true"
                />
              ) : (
                <XCircle
                  className="mt-0.5 h-4 w-4 shrink-0"
                  style={{ color: "var(--danger-ink)" }}
                  aria-hidden="true"
                />
              )}
              <div>
                <div className="font-bold text-[var(--ink-primary)]">{item.label}</div>
                <div className="mt-0.5 text-[var(--ink-secondary)]">{item.detail}</div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Weak bullets needing quantifiable impact */}
      {result.weakBullets.length > 0 && (
        <div className="surface-card p-4">
          <h3 className="mb-2 text-xs font-bold text-[var(--ink-primary)]">
            Güçlendirilebilecek Maddeler ({result.weakBullets.length})
          </h3>
          <div className="space-y-2">
            {result.weakBullets.slice(0, 6).map((finding) => (
              <div
                key={`${finding.itemId}-${finding.bulletIndex}`}
                className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-2.5 text-xs"
              >
                <div className="font-semibold text-[var(--ink-muted)]">{finding.itemTitle}</div>
                <p className="mt-1 text-[var(--ink-primary)]">&ldquo;{finding.text}&rdquo;</p>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px]" style={{ color: "var(--copper-accent)" }}>
                    {finding.reason}
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenAiRewrite(finding.text, finding.itemTitle)}
                    className="btn-subtle pressable inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold"
                  >
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    Cümleyi Güçlendir
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
