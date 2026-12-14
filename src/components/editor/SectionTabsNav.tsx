import { motion, Reorder, useReducedMotion } from "motion/react";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  FileText,
  GripVertical,
  ScanSearch,
  UserRound,
} from "lucide-react";
import type { CVLanguage, EditorTabId, SectionConfig, SectionId } from "../../types/cv";
import { getSectionLabel } from "../../lib/i18n";

interface SectionTabsNavProps {
  activeTab: EditorTabId;
  sections: SectionConfig[];
  language: CVLanguage;
  animationsEnabled: boolean;
  atsScore: number;
  onSelectTab: (tab: EditorTabId) => void;
  onReorderSections: (next: SectionConfig[]) => void;
  onMoveSection: (fromIndex: number, toIndex: number) => void;
  onToggleVisibility: (id: SectionId) => void;
}

export function SectionTabsNav({
  activeTab,
  sections,
  language,
  animationsEnabled,
  atsScore,
  onSelectTab,
  onReorderSections,
  onMoveSection,
  onToggleVisibility,
}: SectionTabsNavProps) {
  const reduced = useReducedMotion();
  const useMotion = animationsEnabled && !reduced;

  const pillTransition = useMotion
    ? { type: "spring" as const, duration: 0.38, bounce: 0 }
    : { duration: 0 };

  const fixedTabs: Array<{ id: EditorTabId; label: string; icon: React.ReactNode; badge?: string }> = [
    {
      id: "personal",
      label: "Kişisel Bilgiler",
      icon: <UserRound className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
    },
    {
      id: "cover-letter",
      label: "Ön Yazı (Cover Letter)",
      icon: <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
    },
    {
      id: "ats",
      label: "ATS Röntgeni",
      icon: <ScanSearch className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
      badge: `${atsScore}`,
    },
  ];

  return (
    <nav aria-label="Özgeçmiş bölümleri" className="space-y-2.5">
      {/* Top fixed tool tabs with shared sliding active pill */}
      <div className="grid grid-cols-1 gap-1 sm:grid-cols-3 lg:grid-cols-1">
        {fixedTabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              aria-current={isActive ? "page" : undefined}
              className={`pressable relative flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-semibold ${
                isActive ? "text-[var(--inv-ink)]" : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="studio-section-active-pill"
                  transition={pillTransition}
                  className="spring-pill-thumb absolute inset-0 rounded-lg bg-[var(--inv-bg)]"
                  aria-hidden="true"
                />
              )}
              <span className="relative z-10 flex items-center gap-2 truncate">
                {tab.icon}
                <span className="truncate">{tab.label}</span>
              </span>
              {tab.badge && (
                <span
                  className={`font-mono-code tabular-nums relative z-10 rounded px-1.5 py-0.5 text-[10px] font-bold ${
                    isActive
                      ? "bg-[var(--inv-ink)]/15 text-[var(--inv-ink)]"
                      : "bg-[var(--surface-elevated)] text-[var(--ink-primary)]"
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Draggable / Reorderable CV sections (simultaneous FLIP with right A4 sheet) */}
      <div className="border-t border-[var(--border-hairline)] pt-2.5">
        <div className="mb-1.5 flex items-center justify-between px-1">
          <span className="text-[11px] font-bold text-[var(--ink-muted)]">
            Sürükle &amp; Sırala Bölümler
          </span>
          <span className="font-mono-code text-[10px] text-[var(--ink-muted)]">
            {sections.filter((s) => s.visible).length}/{sections.length} açık
          </span>
        </div>

        <Reorder.Group
          axis="y"
          values={sections}
          onReorder={onReorderSections}
          className="space-y-1"
          aria-label="Sürüklenebilir özgeçmiş bölüm sırası"
        >
          {sections.map((sec, index) => {
            const isActive = activeTab === sec.id;
            const label = getSectionLabel(sec.id, language);

            return (
              <Reorder.Item
                key={sec.id}
                value={sec}
                layout="position"
                transition={useMotion ? { type: "spring", duration: 0.36, bounce: 0 } : { duration: 0 }}
                className={`group relative flex items-center gap-1 rounded-lg border px-1.5 py-1 text-xs ${
                  isActive
                    ? "border-[var(--inv-bg)]"
                    : "border-[var(--border-hairline)] bg-[var(--surface-page)]"
                } ${!sec.visible ? "opacity-60" : ""}`}
              >
                {isActive && (
                  <motion.span
                    layoutId="studio-section-active-pill"
                    transition={pillTransition}
                    className="spring-pill-thumb absolute inset-0 rounded-[7px] bg-[var(--inv-bg)]"
                    aria-hidden="true"
                  />
                )}

                <span
                  className={`relative z-10 cursor-grab px-0.5 active:cursor-grabbing ${
                    isActive ? "text-[var(--inv-ink)]/70" : "text-[var(--ink-muted)]"
                  }`}
                  title="Sürükleyerek sırayı değiştir"
                  aria-hidden="true"
                >
                  <GripVertical className="h-3.5 w-3.5" />
                </span>

                <button
                  type="button"
                  onClick={() => onSelectTab(sec.id)}
                  className={`relative z-10 min-w-0 flex-1 truncate py-1 text-left font-semibold ${
                    isActive ? "text-[var(--inv-ink)]" : "text-[var(--ink-primary)]"
                  }`}
                >
                  {label}
                </button>

                {/* Accessible keyboard reorder buttons */}
                <div className="relative z-10 flex items-center gap-0.5">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => onMoveSection(index, index - 1)}
                    aria-label={`${label} bölümünü yukarı taşı`}
                    className={`inline-flex h-6 w-6 items-center justify-center rounded disabled:opacity-30 ${
                      isActive
                        ? "text-[var(--inv-ink)] hover:bg-white/15"
                        : "text-[var(--ink-muted)] hover:bg-[var(--surface-elevated)] hover:text-[var(--ink-primary)]"
                    }`}
                  >
                    <ArrowUp className="h-3 w-3" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={index === sections.length - 1}
                    onClick={() => onMoveSection(index, index + 1)}
                    aria-label={`${label} bölümünü aşağı taşı`}
                    className={`inline-flex h-6 w-6 items-center justify-center rounded disabled:opacity-30 ${
                      isActive
                        ? "text-[var(--inv-ink)] hover:bg-white/15"
                        : "text-[var(--ink-muted)] hover:bg-[var(--surface-elevated)] hover:text-[var(--ink-primary)]"
                    }`}
                  >
                    <ArrowDown className="h-3 w-3" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleVisibility(sec.id)}
                    aria-label={sec.visible ? `${label} bölümünü gizle` : `${label} bölümünü göster`}
                    aria-pressed={sec.visible}
                    className={`inline-flex h-6 w-6 items-center justify-center rounded ${
                      isActive
                        ? "text-[var(--inv-ink)] hover:bg-white/15"
                        : "text-[var(--ink-muted)] hover:bg-[var(--surface-elevated)] hover:text-[var(--ink-primary)]"
                    }`}
                  >
                    <span className="icon-morph-wrap h-3.5 w-3.5" aria-hidden="true">
                      <span className="icon-morph-item" data-active={sec.visible ? "true" : "false"}>
                        <Eye className="h-3.5 w-3.5" />
                      </span>
                      <span className="icon-morph-item" data-active={sec.visible ? "false" : "true"}>
                        <EyeOff className="h-3.5 w-3.5" />
                      </span>
                    </span>
                  </button>
                </div>
              </Reorder.Item>
            );
          })}
        </Reorder.Group>
      </div>
    </nav>
  );
}
