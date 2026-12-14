import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import { AlertTriangle, CheckCircle2, Minimize2, Printer, ZoomIn, ZoomOut } from "lucide-react";
import type { CVDocument, DensityId, SectionId, TemplateId } from "../../types/cv";
import { CV_LABELS } from "../../lib/i18n";
import { QrCodeSvg } from "./QrCodeSvg";
import { CvSectionContent, hasSectionContent, normalizeHref, stripProtocol } from "./CvSectionBlocks";

const A4_HEIGHT_MM = 297;
const A4_WIDTH_PX = 793.7; // 210mm at 96dpi
const A4_HEIGHT_PX = 1122.52; // 297mm at 96dpi

const SIDEBAR_SECTIONS = new Set<SectionId>(["skills", "languages", "certificates", "references"]);

interface A4SheetProps {
  doc: CVDocument;
  templateOverride?: TemplateId;
  animationsEnabled: boolean;
  onMeasureHeight?: (px: number) => void;
}

function SheetHeader({
  doc,
  styleKind,
  accent,
}: {
  doc: CVDocument;
  styleKind: Exclude<TemplateId, "cover-letter">;
  accent: string;
}) {
  const L = CV_LABELS[doc.language];
  const p = doc.personal;
  const qrLink = doc.qrUrl.trim() || normalizeHref(p.github) || normalizeHref(p.website) || normalizeHref(p.linkedin);

  const contactItems: Array<{ label: string; href?: string }> = [];
  if (p.email.trim()) contactItems.push({ label: p.email.trim(), href: `mailto:${p.email.trim()}` });
  if (p.phone.trim()) contactItems.push({ label: p.phone.trim(), href: `tel:${p.phone.replace(/\s+/g, "")}` });
  if (p.location.trim()) contactItems.push({ label: p.location.trim() });
  if (p.github.trim()) contactItems.push({ label: stripProtocol(p.github), href: normalizeHref(p.github) });
  if (p.linkedin.trim()) contactItems.push({ label: stripProtocol(p.linkedin), href: normalizeHref(p.linkedin) });
  if (p.website.trim()) contactItems.push({ label: stripProtocol(p.website), href: normalizeHref(p.website) });

  const photoEl =
    doc.showPhoto && p.photoDataUrl ? (
      <img
        src={p.photoDataUrl}
        alt={p.fullName || "Profil fotoğrafı"}
        width={68}
        height={68}
        className={`h-[68px] w-[68px] shrink-0 border border-neutral-300 object-cover ${
          doc.photoShape === "circle" ? "rounded-full" : "rounded-md"
        }`}
      />
    ) : null;

  const qrEl =
    doc.showQr && qrLink ? (
      <div className="flex shrink-0 flex-col items-center">
        <div className="rounded border border-neutral-200 p-[2px]">
          <QrCodeSvg url={qrLink} size={50} color={accent} label={L.misc.portfolioQr} />
        </div>
        <span className="mt-0.5 text-[6.6pt] font-medium text-neutral-500">{L.misc.portfolioQr}</span>
      </div>
    ) : null;

  if (styleKind === "harvard") {
    return (
      <header className="mb-3 border-b-2 pb-2.5" style={{ borderColor: accent }}>
        <div className="flex items-center justify-between gap-3">
          {photoEl}
          <div className={`min-w-0 flex-1 ${!photoEl && !qrEl ? "text-center" : ""}`}>
            <h1 className="text-[18.5pt] font-bold leading-[1.15] tracking-[-0.015em] text-neutral-950">
              {p.fullName || "Ad Soyad"}
            </h1>
            {p.title && (
              <p className="mt-0.5 text-[10pt] font-medium text-neutral-700">{p.title}</p>
            )}
            <div
              className={`mt-1.5 flex flex-wrap gap-x-2.5 gap-y-0.5 text-[8.5pt] text-neutral-700 ${
                !photoEl && !qrEl ? "justify-center" : ""
              }`}
            >
              {contactItems.map((item, i) => (
                <span key={i} className="inline-flex items-center gap-2">
                  {i > 0 && <span className="text-neutral-400" aria-hidden="true">|</span>}
                  {item.href ? (
                    <a href={item.href} target={item.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer">
                      {item.label}
                    </a>
                  ) : (
                    item.label
                  )}
                </span>
              ))}
            </div>
          </div>
          {qrEl}
        </div>
      </header>
    );
  }

  if (styleKind === "mtal-intern") {
    return (
      <header className="mb-3.5 border-b pb-3" style={{ borderColor: accent }}>
        <div
          className="mb-2 inline-block rounded px-2 py-0.5 text-[7.8pt] font-bold uppercase tracking-[0.06em]"
          style={{ backgroundColor: `${accent}14`, color: accent }}
        >
          {L.mtal.badge}
        </div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            {photoEl}
            <div className="min-w-0">
              <h1 className="text-[18pt] font-extrabold leading-[1.12] tracking-[-0.02em] text-neutral-950">
                {p.fullName || "Ad Soyad"}
              </h1>
              {p.title && (
                <p className="mt-0.5 text-[9.8pt] font-semibold" style={{ color: accent }}>
                  {p.title}
                </p>
              )}
              <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5 text-[8.5pt] text-neutral-700">
                {contactItems.map((item, i) => (
                  <span key={i}>
                    {item.href ? (
                      <a href={item.href} target={item.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer">
                        {item.label}
                      </a>
                    ) : (
                      item.label
                    )}
                  </span>
                ))}
              </div>
            </div>
          </div>
          {qrEl}
        </div>
      </header>
    );
  }

  // engineering, editorial, fresh-grad header
  return (
    <header
      className="mb-3.5 flex items-start justify-between gap-3 border-b pb-3"
      style={{ borderColor: styleKind === "editorial" ? "#111827" : `${accent}45` }}
    >
      <div className="flex min-w-0 flex-1 items-center gap-3">
        {photoEl}
        <div className="min-w-0">
          <h1
            className="text-[18.5pt] font-extrabold leading-[1.12] tracking-[-0.02em]"
            style={{ color: styleKind === "engineering" ? accent : "#0a0a0a" }}
          >
            {p.fullName || "Ad Soyad"}
          </h1>
          {p.title && (
            <p className="mt-0.5 text-[10pt] font-medium text-neutral-700">{p.title}</p>
          )}
          <div className="a4-mono-meta mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5 text-[8.4pt] text-neutral-700">
            {contactItems.map((item, i) => (
              <span key={i}>
                {item.href ? (
                  <a href={item.href} target={item.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer">
                    {item.label}
                  </a>
                ) : (
                  item.label
                )}
              </span>
            ))}
          </div>
        </div>
      </div>
      {qrEl}
    </header>
  );
}

export function A4Sheet({ doc, templateOverride, animationsEnabled, onMeasureHeight }: A4SheetProps) {
  const innerRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const useMotion = animationsEnabled && !reduced;

  const activeTemplate = templateOverride ?? doc.templateId;
  const pairedStyle =
    activeTemplate === "cover-letter" ? doc.pairedCvTemplateId : activeTemplate;

  const densityPadding: Record<DensityId, string> = {
    compact: "11mm 13mm",
    balanced: "15mm 16mm",
    spacious: "19mm 19mm",
  };
  const densityGap: Record<DensityId, string> = {
    compact: "space-y-2.5",
    balanced: "space-y-3.5",
    spacious: "space-y-5",
  };
  const densityScale: Record<DensityId, number> = {
    compact: 0.94,
    balanced: 1,
    spacious: 1.04,
  };

  useLayoutEffect(() => {
    if (!onMeasureHeight || !innerRef.current) return;
    const el = innerRef.current;
    const report = () => onMeasureHeight(el.scrollHeight);
    report();
    const ro = new ResizeObserver(report);
    ro.observe(el);
    return () => ro.disconnect();
  }, [onMeasureHeight, doc, activeTemplate]);

  const visibleSections = doc.sections.filter((s) => s.visible && hasSectionContent(doc, s.id));
  const L = CV_LABELS[doc.language];
  const fontClass = `a4-font-${doc.fontId}`;
  const effectiveScale = Number((densityScale[doc.density] * doc.fitScale).toFixed(3));

  const renderSectionList = (list: typeof visibleSections, variant: Exclude<TemplateId, "cover-letter">) => (
    <div className={densityGap[doc.density]}>
      {list.map((sec) =>
        useMotion ? (
          <motion.section
            key={sec.id}
            layout="position"
            transition={{ type: "spring", duration: 0.38, bounce: 0 }}
          >
            <CvSectionContent doc={doc} sectionId={sec.id} accent={doc.accentColor} variant={variant} />
          </motion.section>
        ) : (
          <section key={sec.id}>
            <CvSectionContent doc={doc} sectionId={sec.id} accent={doc.accentColor} variant={variant} />
          </section>
        )
      )}
    </div>
  );

  // Fresh-grad elevates education & projects cleanly if user hasn't explicitly reordered differently
  const orderedForTemplate =
    activeTemplate === "fresh-grad"
      ? [...visibleSections].sort((a, b) => {
          const priority: Partial<Record<SectionId, number>> = {
            summary: 0,
            education: 1,
            projects: 2,
            skills: 3,
          };
          const pa = priority[a.id] ?? 10;
          const pb = priority[b.id] ?? 10;
          if (pa !== pb) return pa - pb;
          return 0;
        })
      : visibleSections;

  return (
    <article
      ref={innerRef}
      lang={doc.language}
      className={`a4-sheet ${fontClass}`}
      style={{
        padding: densityPadding[doc.density],
        fontSize: `${effectiveScale * 100}%`,
      }}
      data-template={activeTemplate}
      aria-label={`${doc.personal.fullName || "Özgeçmiş"} A4 önizlemesi`}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={activeTemplate}
          initial={useMotion ? { opacity: 0.45, scale: 0.985 } : false}
          animate={{ opacity: 1, scale: 1 }}
          exit={useMotion ? { opacity: 0.35, scale: 0.99 } : undefined}
          transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
        >
          <SheetHeader doc={doc} styleKind={pairedStyle} accent={doc.accentColor} />

          {activeTemplate === "cover-letter" ? (
            <div className="mt-5 space-y-4 text-[10pt] leading-[1.68] text-neutral-850">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-neutral-200 pb-3 text-[9.2pt]">
                <div>
                  {doc.coverLetter.recipientName && (
                    <div className="font-bold text-neutral-950">{doc.coverLetter.recipientName}</div>
                  )}
                  {doc.coverLetter.recipientTitle && (
                    <div className="text-neutral-700">{doc.coverLetter.recipientTitle}</div>
                  )}
                  {doc.coverLetter.companyName && (
                    <div className="font-semibold text-neutral-900">{doc.coverLetter.companyName}</div>
                  )}
                  {doc.coverLetter.companyAddress && (
                    <div className="text-neutral-600">{doc.coverLetter.companyAddress}</div>
                  )}
                </div>
                {doc.coverLetter.date && (
                  <div className="a4-mono-meta tabular-nums text-[8.8pt] text-neutral-600">
                    {doc.coverLetter.date}
                  </div>
                )}
              </div>

              {doc.coverLetter.subject && (
                <div className="text-[10pt]">
                  <span className="font-bold" style={{ color: doc.accentColor }}>
                    {L.misc.subject}:{" "}
                  </span>
                  <span className="font-semibold text-neutral-950">{doc.coverLetter.subject}</span>
                </div>
              )}

              <p className="font-medium text-neutral-950">{doc.coverLetter.salutation}</p>

              <div className="space-y-3.5 text-neutral-800">
                {doc.coverLetter.paragraphs
                  .filter((p) => p.trim())
                  .map((paragraph, i) => (
                    <p key={i}>{paragraph}</p>
                  ))}
              </div>

              <div className="pt-4">
                <p className="text-neutral-800">{doc.coverLetter.closing}</p>
                <p className="mt-2 text-[10.5pt] font-bold text-neutral-950">
                  {doc.personal.fullName}
                </p>
                {doc.personal.title && (
                  <p className="text-[8.8pt] text-neutral-600">{doc.personal.title}</p>
                )}
              </div>
            </div>
          ) : activeTemplate === "editorial" ? (
            <LayoutGroup id="a4-editorial-flip">
              <div className="grid grid-cols-[1fr_2.15fr] gap-5">
                <aside className="border-r border-neutral-200 pr-4">
                  {renderSectionList(
                    visibleSections.filter((s) => SIDEBAR_SECTIONS.has(s.id)),
                    "editorial"
                  )}
                </aside>
                <div>
                  {renderSectionList(
                    visibleSections.filter((s) => !SIDEBAR_SECTIONS.has(s.id)),
                    "editorial"
                  )}
                </div>
              </div>
            </LayoutGroup>
          ) : (
            <LayoutGroup id="a4-single-flip">
              {renderSectionList(orderedForTemplate, activeTemplate)}
            </LayoutGroup>
          )}
        </motion.div>
      </AnimatePresence>
    </article>
  );
}

interface A4PreviewStageProps {
  doc: CVDocument;
  animationsEnabled: boolean;
  onFitToOnePage: () => void;
  onResetFit: () => void;
  onPrintSingle: () => void;
  onPrintPackage: () => void;
  printPackageMode: boolean;
}

export function A4PreviewStage({
  doc,
  animationsEnabled,
  onFitToOnePage,
  onResetFit,
  onPrintSingle,
  onPrintPackage,
  printPackageMode,
}: A4PreviewStageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [autoZoom, setAutoZoom] = useState(0.72);
  const [manualZoomOffset, setManualZoomOffset] = useState(0);
  const [measuredHeightPx, setMeasuredHeightPx] = useState(A4_HEIGHT_PX);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const calc = () => {
      const available = el.clientWidth - 36;
      const fitted = Math.max(0.36, Math.min(0.95, available / A4_WIDTH_PX));
      setAutoZoom(fitted);
    };
    calc();
    const ro = new ResizeObserver(calc);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const zoom = Math.max(0.35, Math.min(1.15, Number((autoZoom + manualZoomOffset).toFixed(2))));
  const overflowPx = Math.max(0, measuredHeightPx - A4_HEIGHT_PX - 6);
  const isOverflowing = overflowPx > 0;
  const pageFillPct = Math.round((measuredHeightPx / A4_HEIGHT_PX) * 100);
  const scaledHeight = Math.max(A4_HEIGHT_PX, measuredHeightPx) * zoom;

  return (
    <section
      className="a4-paper-stage flex h-full flex-col overflow-hidden"
      aria-label="Canlı A4 kâğıt önizleme sahnesi"
    >
      {/* Preview control strip */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] bg-[var(--surface-page)] px-4 py-2 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono-code tabular-nums rounded border border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-2 py-0.5 font-semibold text-[var(--ink-secondary)]">
            A4 · 210×{A4_HEIGHT_MM} mm
          </span>
          {isOverflowing ? (
            <span
              role="status"
              className="inline-flex items-center gap-1.5 rounded px-2 py-0.5 font-semibold"
              style={{ backgroundColor: "var(--copper-soft)", color: "var(--copper-accent)" }}
            >
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="tabular-nums">
                1. sayfayı %{pageFillPct - 100} aşıyor
              </span>
            </span>
          ) : (
            <span
              role="status"
              className="inline-flex items-center gap-1 rounded px-2 py-0.5 font-semibold"
              style={{ backgroundColor: "var(--success-soft)", color: "var(--success-ink)" }}
            >
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="tabular-nums">Tek sayfaya sığıyor (%{Math.min(100, pageFillPct)})</span>
            </span>
          )}

          {isOverflowing && (
            <button
              type="button"
              onClick={onFitToOnePage}
              className="pressable inline-flex items-center gap-1 rounded border px-2.5 py-1 font-semibold"
              style={{
                borderColor: "var(--copper-accent)",
                backgroundColor: "var(--copper-soft)",
                color: "var(--copper-accent)",
              }}
            >
              <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
              Tek Sayfaya Sığdır
            </button>
          )}
          {!isOverflowing && doc.fitScale < 0.99 && (
            <button
              type="button"
              onClick={onResetFit}
              className="btn-subtle pressable px-2 py-0.5 text-[11px] font-medium"
            >
              Ölçeği Sıfırla (%{Math.round(doc.fitScale * 100)})
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setManualZoomOffset((z) => Math.max(-0.35, z - 0.08))}
            className="btn-subtle pressable inline-flex h-7 w-7 items-center justify-center"
            aria-label="Önizlemeyi uzaklaştır"
          >
            <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <span className="font-mono-code tabular-nums w-11 text-center text-[11px] font-semibold text-[var(--ink-secondary)]">
            %{Math.round(zoom * 100)}
          </span>
          <button
            type="button"
            onClick={() => setManualZoomOffset((z) => Math.min(0.4, z + 0.08))}
            className="btn-subtle pressable inline-flex h-7 w-7 items-center justify-center"
            aria-label="Önizlemeyi yakınlaştır"
          >
            <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onPrintPackage}
            className="btn-subtle pressable ml-1 hidden items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold sm:inline-flex"
            title="CV ve uyumlu Ön Yazıyı tek PDF paketi olarak yazdır"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            CV + Ön Yazı Paketi
          </button>
          <button
            type="button"
            onClick={onPrintSingle}
            className="btn-ink pressable inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-bold"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            PDF İndir
          </button>
        </div>
      </div>

      {/* Scrollable A4 canvas */}
      <div
        ref={containerRef}
        className="thin-scroll print-only-container flex-1 overflow-auto p-5"
      >
        <div
          className="mx-auto flex flex-col items-center"
          style={{
            minHeight: `${scaledHeight + 24}px`,
          }}
        >
          <div
            className="a4-scale-wrapper relative"
            style={{
              width: `${A4_WIDTH_PX}px`,
              transform: `scale(${zoom})`,
              transformOrigin: "top center",
              marginBottom: `${-(Math.max(A4_HEIGHT_PX, measuredHeightPx) * (1 - zoom))}px`,
            }}
          >
            <A4Sheet
              doc={doc}
              animationsEnabled={animationsEnabled}
              onMeasureHeight={setMeasuredHeightPx}
            />

            {/* Copper A4 page boundary cutline when overflowing 297mm */}
            {isOverflowing && (
              <div
                className="no-print pointer-events-none absolute right-0 left-0 z-20 flex items-center"
                style={{ top: `${A4_HEIGHT_PX}px` }}
                aria-hidden="true"
              >
                <div
                  className="overflow-cutline-bar h-[2px] flex-1"
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(90deg, var(--copper-accent) 0 10px, transparent 10px 16px)",
                  }}
                />
                <span
                  className="font-mono-code rounded-full px-2.5 py-0.5 text-[10px] font-bold text-white shadow-sm"
                  style={{ backgroundColor: "var(--copper-accent)" }}
                >
                  Sayfa 1 sınırı · 297 mm
                </span>
                <div
                  className="overflow-cutline-bar h-[2px] flex-1"
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(90deg, var(--copper-accent) 0 10px, transparent 10px 16px)",
                  }}
                />
              </div>
            )}

            {/* When printing full internship/application package (CV + Cover Letter), append paired page */}
            {printPackageMode && (
              <div className="a4-sheet-page-break hidden print:block">
                <A4Sheet
                  doc={doc}
                  templateOverride={
                    doc.templateId === "cover-letter" ? doc.pairedCvTemplateId : "cover-letter"
                  }
                  animationsEnabled={false}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
