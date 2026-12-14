import { useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  CopyPlus,
  Download,
  FileCode2,
  Home,
  LayoutTemplate,
  Moon,
  Palette,
  Printer,
  Sparkles,
  Sun,
  Trash2,
  Upload,
  Zap,
  ZapOff,
} from "lucide-react";
import type {
  CVDocument,
  CVLanguage,
  DensityId,
  FontId,
  TemplateId,
  ThemePresetId,
} from "../types/cv";
import { ACCENT_COLORS, DENSITY_OPTIONS, FONT_OPTIONS, TEMPLATES } from "../lib/i18n";
import { THEME_PRESETS, type ResolvedTheme } from "../lib/theme";

interface StudioTopBarProps {
  doc: CVDocument;
  profiles: CVDocument[];
  resolvedTheme: ResolvedTheme;
  themePreset: ThemePresetId;
  animationsEnabled: boolean;
  lowRamMode: boolean;
  onGoHome: () => void;
  onSelectProfile: (id: string) => void;
  onDuplicateProfile: (newName: string) => void;
  onDeleteProfile: (id: string) => void;
  onRenameProfile: (name: string) => void;
  onSelectTemplate: (id: TemplateId) => void;
  onSelectFont: (id: FontId) => void;
  onSelectAccent: (hex: string) => void;
  onSelectDensity: (id: DensityId) => void;
  onSelectLanguage: (lang: CVLanguage) => void;
  onToggleTheme: (origin: { x: number; y: number }) => void;
  onSelectThemePreset: (preset: ThemePresetId, origin: { x: number; y: number }) => void;
  onToggleLowRam: () => void;
  onExportJson: () => void;
  onExportMarkdown: () => void;
  onImportJsonFile: (file: File) => void;
  onOpenAi: () => void;
  onPrintPdf: () => void;
}

export function StudioTopBar({
  doc,
  profiles,
  resolvedTheme,
  themePreset,
  animationsEnabled,
  lowRamMode,
  onGoHome,
  onSelectProfile,
  onDuplicateProfile,
  onDeleteProfile,
  onRenameProfile,
  onSelectTemplate,
  onSelectFont,
  onSelectAccent,
  onSelectDensity,
  onSelectLanguage,
  onToggleTheme,
  onSelectThemePreset,
  onToggleLowRam,
  onExportJson,
  onExportMarkdown,
  onImportJsonFile,
  onOpenAi,
  onPrintPdf,
}: StudioTopBarProps) {
  const reduced = useReducedMotion();
  const useMotion = animationsEnabled && !reduced;
  const pillTransition = useMotion
    ? { type: "spring" as const, duration: 0.36, bounce: 0 }
    : { duration: 0 };

  const [showTemplatesDrawer, setShowTemplatesDrawer] = useState(false);
  const [showThemeMenu, setShowThemeMenu] = useState(false);
  const [showVariantMenu, setShowVariantMenu] = useState(false);
  const [newVariantName, setNewVariantName] = useState("");
  const importRef = useRef<HTMLInputElement>(null);

  const logoSrc =
    resolvedTheme === "dark" ? "./brand/bozkiredu-white.png" : "./brand/bozkiredu-black.png";
  const konplrLogoSrc =
    resolvedTheme === "dark" ? "./brand/konplr-white.png" : "./brand/konplr-black.png";

  const activeTemplateMeta = TEMPLATES.find((t) => t.id === doc.templateId) ?? TEMPLATES[0];

  const handleCardPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--spot-x", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--spot-y", `${e.clientY - rect.top}px`);
  };

  return (
    <header className="glass-header no-print sticky top-0 z-30 border-b border-[var(--border-hairline)]">
      {/* Row 1: Brand, Multi-Variant Switcher, Backup, AI, Low-RAM, Theme, Vector PDF */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 sm:px-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onGoHome}
            className="pressable inline-flex items-center gap-2 rounded-lg px-1.5 py-1 text-left hover:bg-[var(--surface-subtle)]"
            title="KonPLR tanıtım ekranına dön"
          >
            <img src={logoSrc} alt="BozkırEdu" height={20} className="h-[18px] w-auto sm:h-5" />
            <span className="h-4 w-px bg-[var(--border-hairline)]" aria-hidden="true" />
            <img src={konplrLogoSrc} alt="KonPLR" height={18} className="h-[15px] w-auto sm:h-[17px]" />
          </button>

          {/* Multi-Version Variant Manager */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setShowVariantMenu((v) => !v);
                setShowTemplatesDrawer(false);
                setShowThemeMenu(false);
              }}
              aria-expanded={showVariantMenu}
              className="btn-subtle pressable inline-flex max-w-[190px] items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold sm:max-w-[230px]"
            >
              <CopyPlus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{doc.name}</span>
              <span className="font-mono-code tabular-nums rounded bg-[var(--surface-elevated)] px-1 text-[10px]">
                {profiles.length}
              </span>
            </button>

            {showVariantMenu && (
              <div className="panel-frame absolute left-0 top-full z-40 mt-2 w-80 max-w-[92vw] p-3">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-bold">Çoklu CV Varyantları</span>
                  <span className="font-mono-code text-[10px] text-[var(--ink-muted)]">
                    IndexedDB + Yerel
                  </span>
                </div>

                <label className="mb-2 block text-[11px] text-[var(--ink-secondary)]">
                  Aktif varyant adı
                  <input
                    type="text"
                    value={doc.name}
                    onChange={(e) => onRenameProfile(e.target.value)}
                    className="studio-input mt-1 py-1 text-xs font-semibold"
                  />
                </label>

                <div className="thin-scroll max-h-44 space-y-1 overflow-y-auto py-1">
                  {profiles.map((p) => (
                    <div
                      key={p.id}
                      className={`flex items-center justify-between gap-1 rounded-lg border px-2 py-1.5 text-xs ${
                        p.id === doc.id
                          ? "border-[var(--border-strong)] bg-[var(--surface-subtle)] font-bold"
                          : "border-[var(--border-hairline)]"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          onSelectProfile(p.id);
                          setShowVariantMenu(false);
                        }}
                        className="min-w-0 flex-1 truncate text-left"
                      >
                        <div>{p.name}</div>
                        <div className="text-[10px] font-normal text-[var(--ink-muted)]">
                          {p.personal.fullName || "İsimsiz"} · {p.language.toUpperCase()}
                        </div>
                      </button>
                      {profiles.length > 1 && (
                        <button
                          type="button"
                          onClick={() => onDeleteProfile(p.id)}
                          aria-label={`${p.name} varyantını sil`}
                          className="inline-flex h-6 w-6 items-center justify-center rounded hover:bg-[var(--surface-elevated)]"
                          style={{ color: "var(--danger-ink)" }}
                        >
                          <Trash2 className="h-3 w-3" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                <form
                  className="mt-2.5 flex gap-1.5 border-t border-[var(--border-hairline)] pt-2.5"
                  onSubmit={(e) => {
                    e.preventDefault();
                    onDuplicateProfile(newVariantName || `${doc.name} (Varyant)`);
                    setNewVariantName("");
                  }}
                >
                  <input
                    type="text"
                    value={newVariantName}
                    onChange={(e) => setNewVariantName(e.target.value)}
                    placeholder="Örn: İngilizce Staj CV"
                    className="studio-input flex-1 py-1 text-xs"
                  />
                  <button
                    type="submit"
                    className="btn-ink pressable shrink-0 px-2.5 py-1 text-xs font-bold"
                  >
                    Kopyala
                  </button>
                </form>

                <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-[var(--border-hairline)] pt-2.5">
                  <button
                    type="button"
                    onClick={onExportJson}
                    className="btn-subtle pressable inline-flex flex-1 items-center justify-center gap-1 py-1 text-[11px] font-semibold"
                  >
                    <Download className="h-3 w-3" aria-hidden="true" />
                    .JSON Yedek
                  </button>
                  <button
                    type="button"
                    onClick={onExportMarkdown}
                    className="btn-subtle pressable inline-flex flex-1 items-center justify-center gap-1 py-1 text-[11px] font-semibold"
                  >
                    <FileCode2 className="h-3 w-3" aria-hidden="true" />
                    .MD İndir
                  </button>
                  <button
                    type="button"
                    onClick={() => importRef.current?.click()}
                    className="btn-subtle pressable inline-flex w-full items-center justify-center gap-1 py-1 text-[11px] font-semibold"
                  >
                    <Upload className="h-3 w-3" aria-hidden="true" />
                    .JSON Yedek Yükle
                  </button>
                  <input
                    ref={importRef}
                    type="file"
                    accept="application/json,.json"
                    className="sr-only"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) onImportJsonFile(file);
                      e.target.value = "";
                      setShowVariantMenu(false);
                    }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right utility actions */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenAi}
            className="btn-subtle pressable inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold"
            title="İsteğe bağlı ücretsiz OpenRouter BYOK veya anahtarsız istem"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden md:inline">AI Yazım</span>
          </button>

          <button
            type="button"
            onClick={onToggleLowRam}
            aria-pressed={lowRamMode}
            className={`btn-subtle pressable inline-flex items-center gap-1 px-2 py-1.5 text-xs font-semibold ${
              lowRamMode ? "border-[var(--border-strong)]" : ""
            }`}
            title={
              lowRamMode
                ? "Düşük RAM / Animasyonsuz mod açık — normal moda dön"
                : "Animasyonsuz / Düşük RAM modunu aç"
            }
            aria-label={lowRamMode ? "Animasyonsuz düşük RAM modunu kapat" : "Animasyonsuz düşük RAM modunu aç"}
          >
            {lowRamMode ? (
              <ZapOff className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Zap className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span className="hidden xl:inline">{lowRamMode ? "Düşük RAM" : "60 FPS"}</span>
          </button>

          {/* Theme preset picker */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setShowThemeMenu((v) => !v);
                setShowTemplatesDrawer(false);
                setShowVariantMenu(false);
              }}
              aria-expanded={showThemeMenu}
              aria-label="Editöryal tema paletini seç"
              className="btn-subtle pressable inline-flex h-8 w-8 items-center justify-center"
            >
              <Palette className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            {showThemeMenu && (
              <div className="panel-frame absolute right-0 top-full z-40 mt-2 w-56 p-2">
                <div className="mb-1.5 px-2 text-[11px] font-bold text-[var(--ink-muted)]">
                  BozkırEdu Tema Paletleri
                </div>
                {THEME_PRESETS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={(e) => {
                      onSelectThemePreset(t.id, { x: e.clientX, y: e.clientY });
                      setShowThemeMenu(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-xs font-medium hover:bg-[var(--surface-subtle)] ${
                      t.id === themePreset ? "bg-[var(--surface-subtle)] font-bold" : ""
                    }`}
                  >
                    <span>{t.name}</span>
                    <span className="flex items-center gap-0.5">
                      {t.swatches.map((hex, i) => (
                        <span
                          key={i}
                          className="h-3 w-3 rounded-full border border-black/20"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Radial View Transitions dark/light toggle with Sun/Moon icon cross-morph */}
          <button
            type="button"
            onClick={(e) => onToggleTheme({ x: e.clientX, y: e.clientY })}
            className="btn-subtle pressable inline-flex h-8 w-8 items-center justify-center"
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
            onClick={onGoHome}
            className="btn-subtle pressable hidden h-8 w-8 items-center justify-center sm:inline-flex"
            aria-label="Ana tanıtım ekranı"
          >
            <Home className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onPrintPdf}
            className="btn-ink pressable inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Vektörel PDF İndir</span>
          </button>
        </div>
      </div>

      {/* Row 2: Typesetting controls — 6 Templates, Font, Accent Color, Density pill, TR/EN pill */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] bg-[var(--surface-subtle)]/65 px-3 py-1.5 sm:px-4">
        <div className="flex flex-wrap items-center gap-2">
          {/* Template drawer trigger */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setShowTemplatesDrawer((v) => !v);
                setShowVariantMenu(false);
                setShowThemeMenu(false);
              }}
              aria-expanded={showTemplatesDrawer}
              className="btn-outline pressable inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold"
            >
              <LayoutTemplate className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Şablon: {activeTemplateMeta.shortName}</span>
            </button>

            {showTemplatesDrawer && (
              <div className="panel-frame absolute left-0 top-full z-40 mt-2 grid w-[620px] max-w-[94vw] grid-cols-1 gap-2 p-3 sm:grid-cols-2">
                {TEMPLATES.map((tpl) => {
                  const selected = doc.templateId === tpl.id;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onPointerMove={handleCardPointerMove}
                      onClick={() => {
                        onSelectTemplate(tpl.id);
                        setShowTemplatesDrawer(false);
                      }}
                      className={`spotlight-card pressable rounded-xl border p-3 text-left ${
                        selected
                          ? "border-[var(--border-strong)] bg-[var(--surface-subtle)]"
                          : "border-[var(--border-hairline)] bg-[var(--surface-page)] hover:border-[var(--border-strong)]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-[var(--ink-primary)]">
                          {tpl.name}
                        </span>
                        <span className="font-mono-code rounded border border-[var(--border-hairline)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--ink-secondary)]">
                          {tpl.atsBadge}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] leading-snug text-[var(--ink-secondary)]">
                        {tpl.tagline}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Font family selector */}
          <select
            aria-label="CV yazı tipi"
            value={doc.fontId}
            onChange={(e) => onSelectFont(e.target.value as FontId)}
            className="studio-select-compact"
          >
            {FONT_OPTIONS.map((f) => (
              <option key={f.id} value={f.id}>
                Font: {f.label}
              </option>
            ))}
          </select>

          {/* Accent color swatches */}
          <div className="flex items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-page)] px-2 py-1" role="group" aria-label="CV vurgu rengi">
            {ACCENT_COLORS.map((c) => {
              const active = doc.accentColor === c.hex;
              return (
                <button
                  key={c.hex}
                  type="button"
                  onClick={() => onSelectAccent(c.hex)}
                  title={c.label}
                  aria-label={`Vurgu rengi: ${c.label}`}
                  aria-pressed={active}
                  className={`h-4 w-4 rounded-full border transition-transform ${
                    active ? "scale-115 border-[var(--border-strong)] ring-2 ring-[var(--border-strong)] ring-offset-1 ring-offset-[var(--surface-page)]" : "border-black/20 hover:scale-110"
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              );
            })}
          </div>
        </div>

        {/* Right: Density sliding pill + TR/EN sliding pill */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Density switch with shared sliding pill */}
          <div
            className="spring-pill-track inline-flex items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-page)] p-0.5"
            role="group"
            aria-label="Sayfa yoğunluğu"
          >
            {DENSITY_OPTIONS.map((opt) => {
              const active = doc.density === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onSelectDensity(opt.id)}
                  aria-pressed={active}
                  className={`relative rounded-md px-2.5 py-1 text-[11px] font-bold ${
                    active ? "text-[var(--inv-ink)]" : "text-[var(--ink-secondary)]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="density-active-pill"
                      transition={pillTransition}
                      className="spring-pill-thumb absolute inset-0 rounded-md bg-[var(--inv-bg)]"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{opt.label}</span>
                </button>
              );
            })}
          </div>

          {/* TR / EN CV Language switch with shared sliding pill */}
          <div
            className="spring-pill-track inline-flex items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-page)] p-0.5"
            role="group"
            aria-label="CV başlık dili"
          >
            {(["tr", "en"] as CVLanguage[]).map((lang) => {
              const active = doc.language === lang;
              return (
                <button
                  key={lang}
                  type="button"
                  onClick={() => onSelectLanguage(lang)}
                  aria-pressed={active}
                  className={`font-mono-code relative rounded-md px-2.5 py-1 text-[11px] font-extrabold uppercase ${
                    active ? "text-[var(--inv-ink)]" : "text-[var(--ink-secondary)]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="lang-active-pill"
                      transition={pillTransition}
                      className="spring-pill-thumb absolute inset-0 rounded-md bg-[var(--inv-bg)]"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{lang}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </header>
  );
}
