import { useEffect, useRef, useState } from "react";
import { Check, Copy, KeyRound, RefreshCw, Sparkles, Wand2, X } from "lucide-react";
import type { CVDocument } from "../types/cv";
import {
  buildCoverLetterPrompt,
  buildRewriteBulletPrompt,
  DEFAULT_FREE_MODELS,
  fetchLiveFreeModels,
  runOpenRouterCompletion,
  type OpenRouterModelOption,
} from "../lib/openrouter";

interface AiAssistantModalProps {
  isOpen: boolean;
  initialMode: "rewrite" | "cover-letter";
  initialBullet: string;
  initialRoleContext: string;
  doc: CVDocument;
  jobDescription: string;
  apiKey: string;
  model: string;
  onApiKeyChange: (key: string) => void;
  onModelChange: (model: string) => void;
  onApplyCoverLetter: (paragraphs: string[]) => void;
  onClose: () => void;
}

export function AiAssistantModal({
  isOpen,
  initialMode,
  initialBullet,
  initialRoleContext,
  doc,
  jobDescription,
  apiKey,
  model,
  onApiKeyChange,
  onModelChange,
  onApplyCoverLetter,
  onClose,
}: AiAssistantModalProps) {
  const [mode, setMode] = useState<"rewrite" | "cover-letter">(initialMode);
  const [bulletInput, setBulletInput] = useState(initialBullet);
  const [roleContext, setRoleContext] = useState(initialRoleContext);
  const [jdInput, setJdInput] = useState(jobDescription);
  const [models, setModels] = useState<OpenRouterModelOption[]>(DEFAULT_FREE_MODELS);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [copiedOutput, setCopiedOutput] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setBulletInput(initialBullet);
      setRoleContext(initialRoleContext || doc.personal.title);
      setJdInput(jobDescription);
      setError(null);
      setOutput("");
      closeRef.current?.focus();
    }
  }, [isOpen, initialMode, initialBullet, initialRoleContext, jobDescription, doc.personal.title]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const activePrompt =
    mode === "rewrite"
      ? buildRewriteBulletPrompt(bulletInput, roleContext, doc.language)
      : buildCoverLetterPrompt(doc, jdInput);

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(activePrompt);
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 1800);
    } catch {
      setError("Panoya kopyalanamadı. Aşağıdaki istemi elle seçip kopyalayabilirsiniz.");
    }
  };

  const handleCopyOutput = async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      setCopiedOutput(true);
      setTimeout(() => setCopiedOutput(false), 1800);
    } catch {
      // ignore
    }
  };

  const handleRefreshModels = async () => {
    setRefreshing(true);
    setError(null);
    try {
      const next = await fetchLiveFreeModels();
      setModels(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ücretsiz model listesi yenilenemedi.");
    } finally {
      setRefreshing(false);
    }
  };

  const handleRun = async () => {
    if (mode === "rewrite" && !bulletInput.trim()) {
      setError("Güçlendirmek için önce ham iş veya proje cümlesini yazın.");
      return;
    }
    setLoading(true);
    setError(null);
    setOutput("");
    try {
      const text = await runOpenRouterCompletion({
        apiKey,
        model,
        prompt: activePrompt,
      });
      setOutput(text);
    } catch (err) {
      setError(err instanceof Error ? err.message : "OpenRouter isteği başarısız oldu.");
    } finally {
      setLoading(false);
    }
  };

  const handleInsertCoverLetter = () => {
    const paragraphs = output
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);
    if (paragraphs.length > 0) {
      onApplyCoverLetter(paragraphs);
      onClose();
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="panel-frame flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden">
        <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[var(--ink-primary)]" aria-hidden="true" />
            <h2 id="ai-drawer-title" className="text-base font-bold">
              İsteğe Bağlı Yapay Zeka Yazım Asistanı (OpenRouter BYOK)
            </h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="btn-subtle pressable inline-flex h-8 w-8 items-center justify-center"
            aria-label="Asistan penceresini kapat"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="thin-scroll flex-1 space-y-4 overflow-y-auto p-5">
          {/* Mode selector */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setMode("rewrite")}
              className={`pressable rounded-lg border px-3 py-1.5 text-xs font-bold ${
                mode === "rewrite"
                  ? "border-[var(--inv-bg)] bg-[var(--inv-bg)] text-[var(--inv-ink)]"
                  : "border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--ink-secondary)]"
              }`}
            >
              ATS Madde Güçlendirici
            </button>
            <button
              type="button"
              onClick={() => setMode("cover-letter")}
              className={`pressable rounded-lg border px-3 py-1.5 text-xs font-bold ${
                mode === "cover-letter"
                  ? "border-[var(--inv-bg)] bg-[var(--inv-bg)] text-[var(--inv-ink)]"
                  : "border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--ink-secondary)]"
              }`}
            >
              İlana Özel Ön Yazı Taslağı
            </button>
          </div>

          {/* OpenRouter Free BYOK Configuration */}
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-3.5 text-xs">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1 flex items-center gap-1 font-semibold text-[var(--ink-secondary)]">
                  <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                  OpenRouter API Anahtarı (İsteğe bağlı)
                </span>
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => onApiKeyChange(e.target.value)}
                  placeholder="sk-or-v1-... (Yalnızca tarayıcınızda kalır)"
                  className="studio-input font-mono-code text-xs"
                />
              </label>

              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label htmlFor="openrouter-model-select" className="font-semibold text-[var(--ink-secondary)]">
                    Ücretsiz Model Seçimi
                  </label>
                  <button
                    type="button"
                    onClick={handleRefreshModels}
                    disabled={refreshing}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--ink-primary)] underline underline-offset-2 disabled:opacity-50"
                  >
                    <RefreshCw
                      className={`h-3 w-3 ${refreshing ? "animate-spin" : ""}`}
                      aria-hidden="true"
                    />
                    Canlı Yenile
                  </button>
                </div>
                <select
                  id="openrouter-model-select"
                  value={model}
                  onChange={(e) => onModelChange(e.target.value)}
                  className="studio-input text-xs"
                >
                  {models.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label} [{m.badge}]
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <p className="mt-2 text-[11px] text-[var(--ink-muted)]">
              API anahtarınız yoksa hiç sorun değil: alttaki <strong>Anahtarsız İstemi Kopyala</strong> düğmesiyle hazır istemi kopyalayıp istediğiniz sohbet aracına yapıştırabilirsiniz.
            </p>
          </div>

          {mode === "rewrite" ? (
            <div className="space-y-3">
              <label className="block text-xs">
                <span className="mb-1 block font-semibold text-[var(--ink-secondary)]">
                  Hedef Rol / Proje Bağlamı
                </span>
                <input
                  type="text"
                  value={roleContext}
                  onChange={(e) => setRoleContext(e.target.value)}
                  placeholder="Örn: Bilişim Stajyeri — Okul Kütüphane Uygulaması"
                  className="studio-input"
                />
              </label>
              <label className="block text-xs">
                <span className="mb-1 block font-semibold text-[var(--ink-secondary)]">
                  Ham İş veya Proje Cümlesi
                </span>
                <textarea
                  rows={3}
                  value={bulletInput}
                  onChange={(e) => setBulletInput(e.target.value)}
                  placeholder="Örn: Okul bilgisayarlarının formatını attım ve ağ kablolarına baktım."
                  className="studio-input resize-y"
                />
              </label>
            </div>
          ) : (
            <label className="block text-xs">
              <span className="mb-1 block font-semibold text-[var(--ink-secondary)]">
                Hedef İlan Metni (CV bilgileriniz otomatik eklenir)
              </span>
              <textarea
                rows={4}
                value={jdInput}
                onChange={(e) => setJdInput(e.target.value)}
                placeholder="Başvuracağınız iş veya staj ilanının özetini buraya yapıştırın…"
                className="studio-input resize-y"
              />
            </label>
          )}

          {/* Action buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleRun}
              disabled={loading}
              className="btn-ink pressable inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold disabled:opacity-50"
            >
              <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
              {loading ? "Üretiliyor…" : "OpenRouter ile Üret"}
            </button>

            <button
              type="button"
              onClick={handleCopyPrompt}
              className="btn-outline pressable inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold"
            >
              <span className="icon-morph-wrap" aria-hidden="true">
                <span className="icon-morph-item" data-active={copiedPrompt ? "false" : "true"}>
                  <Copy className="h-3.5 w-3.5" />
                </span>
                <span className="icon-morph-item" data-active={copiedPrompt ? "true" : "false"}>
                  <Check className="h-3.5 w-3.5" />
                </span>
              </span>
              {copiedPrompt ? "İstem Kopyalandı" : "Anahtarsız İstemi Kopyala"}
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-lg border px-3 py-2 text-xs font-medium"
              style={{
                borderColor: "var(--danger-ink)",
                backgroundColor: "var(--danger-soft)",
                color: "var(--danger-ink)",
              }}
            >
              {error}
            </div>
          )}

          {output && (
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-3.5">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[var(--ink-primary)]">Üretilen Öneri</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyOutput}
                    className="btn-subtle pressable inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold"
                  >
                    {copiedOutput ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    {copiedOutput ? "Kopyalandı" : "Kopyala"}
                  </button>
                  {mode === "cover-letter" && (
                    <button
                      type="button"
                      onClick={handleInsertCoverLetter}
                      className="btn-ink pressable px-2.5 py-1 text-[11px] font-bold"
                    >
                      Ön Yazıya Aktar
                    </button>
                  )}
                </div>
              </div>
              <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-[var(--ink-primary)]">
                {output}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
