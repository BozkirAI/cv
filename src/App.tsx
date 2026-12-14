import { useCallback, useEffect, useMemo, useState } from "react";
import { MotionConfig } from "motion/react";
import { Eye, PenLine, RotateCcw } from "lucide-react";
import type {
  CVDocument,
  CVLanguage,
  DensityId,
  EditorTabId,
  FontId,
  PhotoShape,
  SectionConfig,
  SectionId,
  TemplateId,
  WorkspaceState,
} from "./types/cv";
import {
  exportDocumentToMarkdown,
  loadWorkspaceFromIdb,
  loadWorkspaceSync,
  parseWorkspaceJson,
  saveWorkspace,
  serializeWorkspaceJson,
} from "./lib/storage";
import { duplicateProfile, reorderSections, toggleSectionVisibility } from "./lib/samples";
import { analyzeAts } from "./lib/ats";
import { useTheme } from "./lib/theme";
import { LandingPage } from "./components/LandingPage";
import { StudioTopBar } from "./components/StudioTopBar";
import { SectionTabsNav } from "./components/editor/SectionTabsNav";
import { EditorForms } from "./components/editor/EditorForms";
import { AtsAnalyzerPanel } from "./components/editor/AtsAnalyzerPanel";
import { A4PreviewStage } from "./components/preview/A4PreviewStage";
import { PhotoCropperModal } from "./components/PhotoCropperModal";
import { AiAssistantModal } from "./components/AiAssistantModal";

function downloadTextFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function App() {
  const [workspace, setWorkspace] = useState<WorkspaceState>(loadWorkspaceSync);
  const [view, setView] = useState<"landing" | "studio">(() =>
    workspace.settings.hasSeenLanding ? "studio" : "landing"
  );
  const [activeTab, setActiveTab] = useState<EditorTabId>("personal");
  const [mobilePane, setMobilePane] = useState<"editor" | "preview">("editor");
  const [jobDescription, setJobDescription] = useState("");
  const [printPackageMode, setPrintPackageMode] = useState(false);

  const [photoModalOpen, setPhotoModalOpen] = useState(false);
  const [aiModal, setAiModal] = useState<{
    open: boolean;
    mode: "rewrite" | "cover-letter";
    bullet: string;
    roleContext: string;
  }>({ open: false, mode: "rewrite", bullet: "", roleContext: "" });

  const [toast, setToast] = useState<{
    message: string;
    undoAction?: () => void;
  } | null>(null);

  const showToast = useCallback((message: string, undoAction?: () => void) => {
    setToast({ message, undoAction });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4200);
    return () => clearTimeout(t);
  }, [toast]);

  // Dismiss zero-flash boot ink curtain cleanly after React mount
  useEffect(() => {
    const curtain = document.getElementById("boot-curtain");
    if (!curtain) return;
    requestAnimationFrame(() => {
      curtain.setAttribute("data-ready", "true");
      setTimeout(() => curtain.remove(), 340);
    });
  }, []);

  // Hydrate full IndexedDB record (including cropped photos) if newer/available
  useEffect(() => {
    let active = true;
    loadWorkspaceFromIdb().then((fromIdb) => {
      if (active && fromIdb && fromIdb.profiles.length > 0) {
        setWorkspace(fromIdb);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Persist workspace to localStorage + IndexedDB
  useEffect(() => {
    const timer = setTimeout(() => {
      void saveWorkspace(workspace);
    }, 180);
    return () => clearTimeout(timer);
  }, [workspace]);

  // Sync Low-RAM & Animations dataset attributes on root
  const animationsEnabled = workspace.settings.animationsEnabled && !workspace.settings.lowRamMode;
  useEffect(() => {
    const root = document.documentElement;
    if (!animationsEnabled) {
      root.dataset.animations = "off";
    } else {
      delete root.dataset.animations;
    }
    if (workspace.settings.lowRamMode) {
      root.dataset.effects = "off";
    } else {
      delete root.dataset.effects;
    }
  }, [animationsEnabled, workspace.settings.lowRamMode]);

  const { preset, resolvedTheme, setPreset, toggleLightDark } = useTheme(animationsEnabled);

  const activeDoc = useMemo(
    () => workspace.profiles.find((p) => p.id === workspace.activeId) ?? workspace.profiles[0],
    [workspace.activeId, workspace.profiles]
  );

  const atsSnapshot = useMemo(
    () => analyzeAts(activeDoc, jobDescription),
    [activeDoc, jobDescription]
  );

  const updateActiveDoc = useCallback((updater: (prev: CVDocument) => CVDocument) => {
    setWorkspace((prev) => ({
      ...prev,
      profiles: prev.profiles.map((doc) =>
        doc.id === prev.activeId
          ? { ...updater(doc), updatedAt: new Date().toISOString() }
          : doc
      ),
    }));
  }, []);

  const handleSelectTab = (tab: EditorTabId) => {
    setActiveTab(tab);
    if (tab === "cover-letter" && activeDoc.templateId !== "cover-letter") {
      updateActiveDoc((prev) => ({ ...prev, templateId: "cover-letter" }));
    } else if (tab !== "cover-letter" && tab !== "ats" && activeDoc.templateId === "cover-letter") {
      updateActiveDoc((prev) => ({ ...prev, templateId: prev.pairedCvTemplateId }));
    }
  };

  const handleSelectTemplate = (id: TemplateId) => {
    updateActiveDoc((prev) => {
      const next: CVDocument = {
        ...prev,
        templateId: id,
        pairedCvTemplateId: id === "cover-letter" ? prev.pairedCvTemplateId : id,
      };
      // Automatically reveal MTAL section when selecting MTAL template
      if (id === "mtal-intern") {
        next.sections = prev.sections.map((s) => (s.id === "mtal" ? { ...s, visible: true } : s));
      }
      return next;
    });
    if (id === "cover-letter") {
      setActiveTab("cover-letter");
    }
  };

  const handleFitToOnePage = () => {
    updateActiveDoc((prev) => {
      if (prev.density === "spacious") return { ...prev, density: "balanced" };
      if (prev.density === "balanced") return { ...prev, density: "compact" };
      return { ...prev, fitScale: Math.max(0.76, Number((prev.fitScale - 0.06).toFixed(2))) };
    });
    showToast("Sayfa yoğunluğu tek A4 sayfasına göre dengelendi.");
  };

  const handleResetFit = () => {
    updateActiveDoc((prev) => ({ ...prev, fitScale: 1, density: "balanced" }));
  };

  const handlePrint = (pack: boolean) => {
    setPrintPackageMode(pack);
    const prevTitle = document.title;
    const safeName = (activeDoc.personal.fullName || "KonPLR-CV")
      .replace(/[^\p{L}\p{N}\s-]/gu, "")
      .trim()
      .replace(/\s+/g, "-");
    document.title = pack ? `${safeName}-Basvuru-Paketi` : `${safeName}-CV`;

    requestAnimationFrame(() => {
      window.print();
      setTimeout(() => {
        document.title = prevTitle;
        setPrintPackageMode(false);
      }, 300);
    });
  };

  const handleExportJson = () => {
    const json = serializeWorkspaceJson(workspace);
    downloadTextFile("konplr-cv-yedek.json", json, "application/json;charset=utf-8");
    showToast("Tüm profiller .json olarak indirildi.");
  };

  const handleExportMarkdown = () => {
    const md = exportDocumentToMarkdown(activeDoc);
    const safeName = (activeDoc.personal.fullName || "ozgecmis")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-");
    downloadTextFile(`${safeName}.md`, md, "text/markdown;charset=utf-8");
    showToast("Özgeçmiş Markdown (.md) olarak indirildi.");
  };

  const handleImportJsonFile = async (file: File) => {
    try {
      const text = await file.text();
      const restored = parseWorkspaceJson(text);
      setWorkspace({
        ...restored,
        settings: { ...restored.settings, hasSeenLanding: true },
      });
      setView("studio");
      showToast(`${restored.profiles.length} profil yedekten geri yüklendi.`);
    } catch {
      showToast("Geçersiz JSON yedek dosyası. BozkırEdu CV yedeği seçin.");
    }
  };

  const handleDuplicateProfile = (newName: string) => {
    const copy = duplicateProfile(activeDoc, newName);
    setWorkspace((prev) => ({
      ...prev,
      activeId: copy.id,
      profiles: [copy, ...prev.profiles],
    }));
    showToast(`"${copy.name}" varyantı oluşturuldu.`);
  };

  const handleDeleteProfile = (id: string) => {
    if (workspace.profiles.length <= 1) return;
    const snapshot = workspace;
    const target = workspace.profiles.find((p) => p.id === id);
    setWorkspace((prev) => {
      const remaining = prev.profiles.filter((p) => p.id !== id);
      return {
        ...prev,
        activeId: prev.activeId === id ? remaining[0].id : prev.activeId,
        profiles: remaining,
      };
    });
    showToast(`"${target?.name ?? "Varyant"}" silindi.`, () => setWorkspace(snapshot));
  };

  const handleAddMissingSkill = (skill: string) => {
    updateActiveDoc((prev) => {
      if (prev.skills.length === 0) {
        return {
          ...prev,
          skills: [{ id: `sk-${Date.now()}`, category: "Teknik Beceriler", items: [skill] }],
        };
      }
      const first = prev.skills[0];
      if (first.items.some((s) => s.toLowerCase() === skill.toLowerCase())) return prev;
      return {
        ...prev,
        skills: prev.skills.map((g, idx) =>
          idx === 0 ? { ...g, items: [...g.items, skill] } : g
        ),
      };
    });
    showToast(`"${skill}" becerilere eklendi.`);
  };

  return (
    <MotionConfig reducedMotion="user">
      <a href="#main-content" className="skip-link">
        Ana içeriğe atla
      </a>

      {view === "landing" ? (
        <LandingPage
          profiles={workspace.profiles}
          resolvedTheme={resolvedTheme}
          animationsEnabled={animationsEnabled}
          onStartStudio={(profileId) => {
            setWorkspace((prev) => ({
              ...prev,
              activeId: profileId ?? prev.activeId,
              settings: { ...prev.settings, hasSeenLanding: true },
            }));
            setView("studio");
          }}
          onImportBackup={handleImportJsonFile}
          onToggleTheme={toggleLightDark}
        />
      ) : (
        <div className="flex min-h-dvh flex-col lg:h-dvh lg:overflow-hidden">
          <StudioTopBar
            doc={activeDoc}
            profiles={workspace.profiles}
            resolvedTheme={resolvedTheme}
            themePreset={preset}
            animationsEnabled={animationsEnabled}
            lowRamMode={workspace.settings.lowRamMode}
            onGoHome={() => setView("landing")}
            onSelectProfile={(id) => setWorkspace((prev) => ({ ...prev, activeId: id }))}
            onDuplicateProfile={handleDuplicateProfile}
            onDeleteProfile={handleDeleteProfile}
            onRenameProfile={(name) => updateActiveDoc((prev) => ({ ...prev, name }))}
            onSelectTemplate={handleSelectTemplate}
            onSelectFont={(fontId: FontId) => updateActiveDoc((prev) => ({ ...prev, fontId }))}
            onSelectAccent={(accentColor) => updateActiveDoc((prev) => ({ ...prev, accentColor }))}
            onSelectDensity={(density: DensityId) =>
              updateActiveDoc((prev) => ({ ...prev, density, fitScale: 1 }))
            }
            onSelectLanguage={(language: CVLanguage) =>
              updateActiveDoc((prev) => ({ ...prev, language }))
            }
            onToggleTheme={toggleLightDark}
            onSelectThemePreset={setPreset}
            onToggleLowRam={() =>
              setWorkspace((prev) => ({
                ...prev,
                settings: {
                  ...prev.settings,
                  lowRamMode: !prev.settings.lowRamMode,
                },
              }))
            }
            onExportJson={handleExportJson}
            onExportMarkdown={handleExportMarkdown}
            onImportJsonFile={handleImportJsonFile}
            onOpenAi={() =>
              setAiModal({
                open: true,
                mode: activeTab === "cover-letter" ? "cover-letter" : "rewrite",
                bullet: "",
                roleContext: activeDoc.personal.title,
              })
            }
            onPrintPdf={() => handlePrint(false)}
          />

          {/* Mobile Editor / A4 Preview Toggle */}
          <div className="no-print flex border-b border-[var(--border-hairline)] bg-[var(--surface-page)] p-2 lg:hidden">
            <div className="grid w-full grid-cols-2 gap-1 rounded-lg bg-[var(--surface-subtle)] p-1">
              <button
                type="button"
                onClick={() => setMobilePane("editor")}
                className={`inline-flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-bold ${
                  mobilePane === "editor"
                    ? "bg-[var(--inv-bg)] text-[var(--inv-ink)]"
                    : "text-[var(--ink-secondary)]"
                }`}
              >
                <PenLine className="h-3.5 w-3.5" aria-hidden="true" />
                Düzenle
              </button>
              <button
                type="button"
                onClick={() => setMobilePane("preview")}
                className={`inline-flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-bold ${
                  mobilePane === "preview"
                    ? "bg-[var(--inv-bg)] text-[var(--inv-ink)]"
                    : "text-[var(--ink-secondary)]"
                }`}
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                Canlı A4 Önizleme
              </button>
            </div>
          </div>

          {/* Split Live Typesetting Workspace */}
          <main
            id="main-content"
            className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[minmax(460px,51%)_1fr]"
          >
            {/* Left: Clean tabbed data + FLIP reorder editor */}
            <div
              className={`no-print min-h-0 border-r border-[var(--border-hairline)] bg-[var(--surface-page)] ${
                mobilePane === "preview" ? "hidden lg:grid" : "grid"
              } grid-cols-1 xl:grid-cols-[206px_1fr]`}
            >
              <aside className="thin-scroll border-b border-[var(--border-hairline)] bg-[var(--surface-subtle)]/45 p-2.5 xl:overflow-y-auto xl:border-r xl:border-b-0">
                <SectionTabsNav
                  activeTab={activeTab}
                  sections={activeDoc.sections}
                  language={activeDoc.language}
                  animationsEnabled={animationsEnabled}
                  atsScore={atsSnapshot.overallScore}
                  onSelectTab={handleSelectTab}
                  onReorderSections={(next: SectionConfig[]) =>
                    updateActiveDoc((prev) => ({ ...prev, sections: next }))
                  }
                  onMoveSection={(from, to) =>
                    updateActiveDoc((prev) => ({
                      ...prev,
                      sections: reorderSections(prev.sections, from, to),
                    }))
                  }
                  onToggleVisibility={(id: SectionId) =>
                    updateActiveDoc((prev) => ({
                      ...prev,
                      sections: toggleSectionVisibility(prev.sections, id),
                    }))
                  }
                />
              </aside>

              <div className="@container thin-scroll overflow-y-auto p-3.5">
                {activeTab === "ats" ? (
                  <AtsAnalyzerPanel
                    doc={activeDoc}
                    jobDescription={jobDescription}
                    onJobDescriptionChange={setJobDescription}
                    onAddMissingSkill={handleAddMissingSkill}
                    onOpenAiRewrite={(bullet, roleContext) =>
                      setAiModal({ open: true, mode: "rewrite", bullet, roleContext })
                    }
                    animationsEnabled={animationsEnabled}
                  />
                ) : (
                  <EditorForms
                    doc={activeDoc}
                    activeTab={activeTab}
                    onUpdateDoc={updateActiveDoc}
                    onOpenPhotoCropper={() => setPhotoModalOpen(true)}
                    onOpenAiRewrite={(bullet, roleContext) =>
                      setAiModal({ open: true, mode: "rewrite", bullet, roleContext })
                    }
                    onOpenAiCoverLetter={() =>
                      setAiModal({
                        open: true,
                        mode: "cover-letter",
                        bullet: "",
                        roleContext: activeDoc.personal.title,
                      })
                    }
                  />
                )}
              </div>
            </div>

            {/* Right: Real millimetric A4 white paper stage */}
            <div
              className={`min-h-0 ${mobilePane === "editor" ? "hidden lg:block" : "block"} print:block`}
            >
              <A4PreviewStage
                doc={activeDoc}
                animationsEnabled={animationsEnabled}
                onFitToOnePage={handleFitToOnePage}
                onResetFit={handleResetFit}
                onPrintSingle={() => handlePrint(false)}
                onPrintPackage={() => handlePrint(true)}
                printPackageMode={printPackageMode}
              />
            </div>
          </main>
        </div>
      )}

      {/* Photo Cropper Modal */}
      <PhotoCropperModal
        isOpen={photoModalOpen}
        initialPhoto={activeDoc.personal.photoDataUrl}
        initialShape={activeDoc.photoShape}
        onClose={() => setPhotoModalOpen(false)}
        onSave={(dataUrl: string, shape: PhotoShape) => {
          updateActiveDoc((prev) => ({
            ...prev,
            showPhoto: true,
            photoShape: shape,
            personal: { ...prev.personal, photoDataUrl: dataUrl },
          }));
          showToast("Fotoğraf kırpıldı ve yerel profilinize kaydedildi.");
        }}
        onRemove={() => {
          updateActiveDoc((prev) => ({
            ...prev,
            showPhoto: false,
            personal: { ...prev.personal, photoDataUrl: "" },
          }));
          showToast("Fotoğraf özgeçmişten kaldırıldı.");
        }}
      />

      {/* OpenRouter BYOK & Keyless Prompt Modal */}
      <AiAssistantModal
        isOpen={aiModal.open}
        initialMode={aiModal.mode}
        initialBullet={aiModal.bullet}
        initialRoleContext={aiModal.roleContext}
        doc={activeDoc}
        jobDescription={jobDescription}
        apiKey={workspace.settings.openRouterApiKey}
        model={workspace.settings.openRouterModel}
        onApiKeyChange={(openRouterApiKey) =>
          setWorkspace((prev) => ({
            ...prev,
            settings: { ...prev.settings, openRouterApiKey },
          }))
        }
        onModelChange={(openRouterModel) =>
          setWorkspace((prev) => ({
            ...prev,
            settings: { ...prev.settings, openRouterModel },
          }))
        }
        onApplyCoverLetter={(paragraphs) => {
          updateActiveDoc((prev) => ({
            ...prev,
            templateId: "cover-letter",
            coverLetter: { ...prev.coverLetter, paragraphs },
          }));
          setActiveTab("cover-letter");
          showToast("Ön yazı taslağı mektup sekmesine aktarıldı.");
        }}
        onClose={() => setAiModal((prev) => ({ ...prev, open: false }))}
      />

      {/* Non-intrusive Status / Undo Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed right-4 bottom-4 z-50 flex items-center gap-3 rounded-xl border border-[var(--border-strong)] bg-[var(--inv-bg)] px-4 py-2.5 text-xs font-semibold text-[var(--inv-ink)] shadow-lg"
        >
          <span>{toast.message}</span>
          {toast.undoAction && (
            <button
              type="button"
              onClick={() => {
                toast.undoAction?.();
                setToast(null);
              }}
              className="inline-flex items-center gap-1 rounded bg-[var(--inv-ink)]/15 px-2 py-0.5 font-bold hover:bg-[var(--inv-ink)]/25"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              Geri Al
            </button>
          )}
        </div>
      )}
    </MotionConfig>
  );
}
