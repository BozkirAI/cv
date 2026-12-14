import { useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  CheckCircle2,
  CopyPlus,
  FileText,
  GraduationCap,
  HardDrive,
  Lock,
  Moon,
  Printer,
  ScanSearch,
  Sparkles,
  Sun,
  Upload,
} from "lucide-react";
import type { CVDocument } from "../types/cv";
import type { ResolvedTheme } from "../lib/theme";
import { TEMPLATES } from "../lib/i18n";

interface LandingPageProps {
  profiles: CVDocument[];
  resolvedTheme: ResolvedTheme;
  animationsEnabled: boolean;
  onStartStudio: (profileId?: string) => void;
  onImportBackup: (file: File) => void;
  onToggleTheme: (origin: { x: number; y: number }) => void;
}

export function LandingPage({
  profiles,
  resolvedTheme,
  animationsEnabled,
  onStartStudio,
  onImportBackup,
  onToggleTheme,
}: LandingPageProps) {
  const reduced = useReducedMotion();
  const useMotion = animationsEnabled && !reduced;
  const importRef = useRef<HTMLInputElement>(null);

  const logoSrc =
    resolvedTheme === "dark" ? "./brand/bozkiredu-white.png" : "./brand/bozkiredu-black.png";
  const konplrLogoSrc =
    resolvedTheme === "dark" ? "./brand/konplr-white.png" : "./brand/konplr-black.png";

  const handleCardPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--spot-x", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--spot-y", `${e.clientY - rect.top}px`);
  };

  return (
    <div className="min-h-dvh">
      {/* Top editorial bar */}
      <header className="glass-header sticky top-0 z-30 border-b border-[var(--border-hairline)]">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <img src={logoSrc} alt="BozkırEdu" height={24} className="h-5 w-auto sm:h-6" />
            <span
              className="h-4 w-px bg-[var(--border-hairline)] sm:h-5"
              aria-hidden="true"
            />
            <img src={konplrLogoSrc} alt="KonPLR" height={22} className="h-[18px] w-auto sm:h-[21px]" />
            <span className="font-mono-code hidden rounded border border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-2 py-0.5 text-[11px] font-semibold text-[var(--ink-secondary)] md:inline">
              cv.bozkiredu.org
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={(e) => onToggleTheme({ x: e.clientX, y: e.clientY })}
              className="btn-subtle pressable inline-flex h-9 w-9 items-center justify-center"
              aria-label={resolvedTheme === "dark" ? "Aydınlık temaya geç" : "Koyu temaya geç"}
            >
              <span className="icon-morph-wrap" aria-hidden="true">
                <span className="icon-morph-item" data-active={resolvedTheme === "dark" ? "true" : "false"}>
                  <Sun className="h-4 w-4" />
                </span>
                <span className="icon-morph-item" data-active={resolvedTheme === "dark" ? "false" : "true"}>
                  <Moon className="h-4 w-4" />
                </span>
              </span>
            </button>
            <button
              type="button"
              onClick={() => onStartStudio()}
              className="btn-ink pressable inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold"
            >
              Stüdyoyu Aç
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <main id="main-content" className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16">
        {/* Hero: Asymmetric BozkırEdu Editorial Split */}
        <section className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">
          <motion.div
            initial={useMotion ? { opacity: 0, y: 14 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
            className="space-y-5"
          >
            <div className="inline-flex flex-wrap items-center gap-2 text-xs font-semibold text-[var(--ink-secondary)]">
              <span className="rounded-md border border-[var(--border-strong)] px-2 py-0.5 font-bold text-[var(--ink-primary)]">
                KonPLR · BozkırEdu
              </span>
              <span>Ücretsiz · Reklamsız · Filigransız · Çevrimdışı PWA</span>
            </div>

            <h1 className="text-3xl font-extrabold leading-[1.12] tracking-[-0.03em] text-[var(--ink-primary)] sm:text-5xl">
              KonPLR ile ATS uyumlu A4 özgeçmiş, ön yazı ve MTAL staj dosyası.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[var(--ink-secondary)]">
              Kart istemeden, üyelik zorlamadan ve verinizi hiçbir sunucuya göndermeden gerçek
              seçilebilir metinli vektörel A4 PDF üretin. İlan metnini yapıştırıp çevrimdışı ATS
              uyumluluk puanınızı anında ölçün.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onStartStudio()}
                className="btn-ink pressable inline-flex items-center gap-2 px-5 py-3 text-sm font-bold"
              >
                Özgeçmiş Hazırlamaya Başla
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => importRef.current?.click()}
                className="btn-outline pressable inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold"
              >
                <Upload className="h-4 w-4" aria-hidden="true" />
                JSON Yedekten Devam Et
              </button>
              <input
                ref={importRef}
                type="file"
                accept="application/json,.json"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) onImportBackup(file);
                  e.target.value = "";
                }}
              />
            </div>

            <div className="grid grid-cols-2 gap-3 pt-4 text-xs sm:grid-cols-4">
              {[
                { icon: Printer, title: "Vektörel A4 PDF", sub: "Seçilebilir metin + link" },
                { icon: ScanSearch, title: "Yerel ATS Röntgeni", sub: "TR / EN ilan eşleşme" },
                { icon: Lock, title: "Sunucusuz Gizlilik", sub: "Yalnızca tarayıcınızda" },
                { icon: CopyPlus, title: "Çoklu Varyant", sub: "Tek profil, çoklu CV" },
              ].map((item) => (
                <div
                  key={item.title}
                  className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-page)] p-3"
                >
                  <item.icon className="mb-1.5 h-4 w-4 text-[var(--ink-primary)]" aria-hidden="true" />
                  <div className="font-bold text-[var(--ink-primary)]">{item.title}</div>
                  <div className="mt-0.5 text-[11px] text-[var(--ink-muted)]">{item.sub}</div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right: Crisp editorial miniature A4 specimen preview */}
          <motion.div
            initial={useMotion ? { opacity: 0, y: 18 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.23, 1, 0.32, 1] }}
            className="panel-frame p-5"
          >
            <div className="mb-3 flex items-center justify-between border-b border-[var(--border-hairline)] pb-2.5 text-xs">
              <span className="font-mono-code font-bold text-[var(--ink-primary)]">
                A4 · 210×297 mm Canlı Dizgi
              </span>
              <span
                className="font-mono-code inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-bold"
                style={{ backgroundColor: "var(--success-soft)", color: "var(--success-ink)" }}
              >
                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                ATS 94 / 100
              </span>
            </div>

            <div className="rounded-lg border border-neutral-200 bg-white p-5 text-neutral-900 shadow-sm">
              <div className="flex items-start justify-between border-b-2 border-neutral-900 pb-2.5">
                <div>
                  <div className="text-base font-extrabold tracking-tight">Kerem Yılmaz</div>
                  <div className="text-[11px] font-semibold text-neutral-600">
                    12. Sınıf MTAL Bilişim · Yazılım Geliştirme Stajyeri
                  </div>
                  <div className="mt-1 font-mono-code text-[9.5px] text-neutral-500">
                    Ankara · github.com/kerem-yilmaz-mtal · kerem@ornek.edu.tr
                  </div>
                </div>
                <span className="rounded bg-neutral-900 px-1.5 py-0.5 font-mono-code text-[9px] font-bold text-white">
                  QR + A4
                </span>
              </div>

              <div className="mt-3 space-y-2.5 text-[10.5px] leading-relaxed">
                <div>
                  <div className="font-bold uppercase tracking-wider text-neutral-900">
                    MTAL Staj ve Atölye Bilgileri
                  </div>
                  <p className="mt-0.5 text-neutral-700">
                    Atatürk MTAL · Bilişim Teknolojileri / Yazılım Geliştirme Dalı · Haftada 3 gün
                    İşletmede Beceri Eğitimi.
                  </p>
                </div>
                <div>
                  <div className="font-bold uppercase tracking-wider text-neutral-900">
                    Projeler ve Açık Kaynak
                  </div>
                  <p className="mt-0.5 text-neutral-700">
                    C# &amp; SQL Server barkodlu kütüphane takip sistemiyle 1.400 kitaplık okul
                    arşivinde arama süresini 3 saniyenin altına indirdim.
                  </p>
                </div>
                <div className="flex flex-wrap gap-1 pt-1">
                  {["C#", "TypeScript", "React", "SQL Server", "Git"].map((tag) => (
                    <span
                      key={tag}
                      className="rounded border border-neutral-200 bg-neutral-50 px-1.5 py-0.5 font-mono-code text-[9.5px] font-semibold text-neutral-800"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </section>

        {/* 3 Ready-to-Inspect Realistic Sample Profiles */}
        <section className="mt-14 border-t border-[var(--border-hairline)] pt-10">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-xl font-extrabold tracking-tight text-[var(--ink-primary)]">
                Tek tıkla incelenebilen 3 gerçekçi hazır profil
              </h2>
              <p className="mt-1 text-sm text-[var(--ink-secondary)]">
                Bir profili seçip bölünmüş canlı A4 stüdyosunda hemen düzenleyin, şablon değiştirin
                veya kendi varyantınızı çoğaltın.
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
            {profiles.slice(0, 3).map((profile, idx) => (
              <button
                key={profile.id}
                type="button"
                onPointerMove={handleCardPointerMove}
                onClick={() => onStartStudio(profile.id)}
                className="spotlight-card surface-card pressable flex flex-col justify-between p-5 text-left hover:border-[var(--border-strong)]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-code rounded border border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-2 py-0.5 text-[10px] font-bold text-[var(--ink-secondary)]">
                      {idx === 0 ? "MTAL Staj Özel" : idx === 1 ? "Mühendislik" : "Klasik Harvard"}
                    </span>
                    <GraduationCap className="h-4 w-4 text-[var(--ink-muted)]" aria-hidden="true" />
                  </div>
                  <h3 className="mt-3 text-base font-extrabold text-[var(--ink-primary)]">
                    {profile.name}
                  </h3>
                  <p className="mt-1 text-xs font-semibold text-[var(--ink-secondary)]">
                    {profile.personal.fullName} · {profile.personal.location}
                  </p>
                  <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-[var(--ink-muted)]">
                    {profile.summary}
                  </p>
                </div>

                <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[var(--ink-primary)]">
                  Bu profille stüdyoyu aç
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* 6 Professional Typesetting Templates */}
        <section className="mt-14 border-t border-[var(--border-hairline)] pt-10">
          <h2 className="text-xl font-extrabold tracking-tight text-[var(--ink-primary)]">
            6 profesyonel A4 dizgi şablonu ve uyumlu ön yazı
          </h2>
          <p className="mt-1 text-sm text-[var(--ink-secondary)]">
            Tüm şablonlar tek tıkla geçiş yapar ve tarayıcının saf vektörel A4 baskı motoruyla
            bulanık ekran görüntüsü olmadan dışa aktarılır.
          </p>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {TEMPLATES.map((tpl) => (
              <div
                key={tpl.id}
                onPointerMove={handleCardPointerMove}
                className="spotlight-card surface-card p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[var(--ink-primary)]">{tpl.name}</h3>
                  <span className="font-mono-code rounded border border-[var(--border-hairline)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--ink-secondary)]">
                    {tpl.atsBadge}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                  {tpl.tagline}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Footer */}
        <footer className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-hairline)] pt-6 text-xs text-[var(--ink-muted)]">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-semibold text-[var(--ink-primary)]">
              KonPLR — BozkırEdu Özgeçmiş ve Staj Dosyası Stüdyosu
            </span>
            <span>Geliştirici: Deniz Çınar Güven (BozkırAI / BozkırEdu)</span>
            <span>Lisans: MIT</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1">
              <HardDrive className="h-3.5 w-3.5" aria-hidden="true" />
              IndexedDB + Çevrimdışı PWA
            </span>
            <span className="inline-flex items-center gap-1">
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              JSON &amp; Markdown Yedek
            </span>
            <span className="inline-flex items-center gap-1">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              İsteğe Bağlı OpenRouter BYOK
            </span>
          </div>
        </footer>
      </main>
    </div>
  );
}
