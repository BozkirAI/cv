import { useEffect, useRef, useState } from "react";
import { Circle, Crop, Square, Trash2, Upload, X } from "lucide-react";
import type { PhotoShape } from "../types/cv";

interface PhotoCropperModalProps {
  isOpen: boolean;
  initialPhoto: string;
  initialShape: PhotoShape;
  onClose: () => void;
  onSave: (dataUrl: string, shape: PhotoShape) => void;
  onRemove: () => void;
}

export function PhotoCropperModal({
  isOpen,
  initialPhoto,
  initialShape,
  onClose,
  onSave,
  onRemove,
}: PhotoCropperModalProps) {
  const [imageSrc, setImageSrc] = useState(initialPhoto);
  const [shape, setShape] = useState<PhotoShape>(initialShape);
  const [zoom, setZoom] = useState(1.1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const imgRef = useRef<HTMLImageElement | null>(null);
  const dragStartRef = useRef({ px: 0, py: 0, ox: 0, oy: 0 });
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (isOpen) {
      setImageSrc(initialPhoto);
      setShape(initialShape);
      setZoom(1.1);
      setOffset({ x: 0, y: 0 });
      setError(null);
      closeBtnRef.current?.focus();
    }
  }, [isOpen, initialPhoto, initialShape]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Yalnızca JPG, PNG veya WebP görsel dosyaları yükleyebilirsiniz.");
      return;
    }
    setError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setImageSrc(reader.result);
        setZoom(1.1);
        setOffset({ x: 0, y: 0 });
      }
    };
    reader.readAsDataURL(file);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!imageSrc) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    dragStartRef.current = { px: e.clientX, py: e.clientY, ox: offset.x, oy: offset.y };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    const dx = e.clientX - dragStartRef.current.px;
    const dy = e.clientY - dragStartRef.current.py;
    setOffset({
      x: Math.max(-140, Math.min(140, dragStartRef.current.ox + dx)),
      y: Math.max(-140, Math.min(140, dragStartRef.current.oy + dy)),
    });
  };

  const handlePointerUp = () => setDragging(false);

  const handleExport = () => {
    const img = imgRef.current;
    if (!img || !imageSrc) {
      setError("Kaydetmek için önce bir fotoğraf seçin.");
      return;
    }
    const outSize = 320;
    const previewSize = 224;
    const canvas = document.createElement("canvas");
    canvas.width = outSize;
    canvas.height = outSize;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, outSize, outSize);

    const natW = img.naturalWidth || 320;
    const natH = img.naturalHeight || 320;
    const baseScale = Math.max(previewSize / natW, previewSize / natH);
    const drawW = natW * baseScale * zoom * (outSize / previewSize);
    const drawH = natH * baseScale * zoom * (outSize / previewSize);
    const cx = outSize / 2 + offset.x * (outSize / previewSize);
    const cy = outSize / 2 + offset.y * (outSize / previewSize);

    ctx.drawImage(img, cx - drawW / 2, cy - drawH / 2, drawW, drawH);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.88);
    onSave(dataUrl, shape);
    onClose();
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cropper-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="panel-frame w-full max-w-md p-5">
        <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
          <div className="flex items-center gap-2">
            <Crop className="h-4 w-4 text-[var(--ink-primary)]" aria-hidden="true" />
            <h2 id="cropper-title" className="text-base font-bold">
              Fotoğraf Kırpıcı (Tarayıcı İçi)
            </h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            className="btn-subtle pressable inline-flex h-8 w-8 items-center justify-center"
            aria-label="Fotoğraf kırpıcıyı kapat"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-3 text-xs text-[var(--ink-secondary)]">
          Fotoğrafınız hiçbir sunucuya yüklenmez; tarayıcıda 320×320 olarak kırpılıp yerel deponuzda saklanır.
        </p>

        <div className="mt-4 flex flex-col items-center gap-4">
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className={`relative flex h-56 w-56 touch-none items-center justify-center overflow-hidden border-2 border-[var(--border-strong)] bg-[var(--surface-subtle)] select-none ${
              shape === "circle" ? "rounded-full" : "rounded-xl"
            } ${imageSrc ? "cursor-grab active:cursor-grabbing" : ""}`}
          >
            {imageSrc ? (
              <img
                ref={imgRef}
                src={imageSrc}
                alt="Kırpma önizlemesi"
                draggable={false}
                className="pointer-events-none max-w-none object-cover"
                style={{
                  minWidth: "100%",
                  minHeight: "100%",
                  transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})`,
                }}
              />
            ) : (
              <div className="flex flex-col items-center gap-2 px-4 text-center text-xs text-[var(--ink-muted)]">
                <Upload className="h-6 w-6" aria-hidden="true" />
                <span>Görsel seçmek için aşağıdaki düğmeyi kullanın</span>
              </div>
            )}
          </div>

          <div className="flex w-full flex-wrap items-center justify-between gap-2">
            <label className="btn-subtle pressable inline-flex cursor-pointer items-center gap-1.5 px-3 py-1.5 text-xs font-semibold">
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              Fotoğraf Seç
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>

            <div className="flex items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-0.5">
              <button
                type="button"
                onClick={() => setShape("circle")}
                className={`pressable inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold ${
                  shape === "circle"
                    ? "bg-[var(--inv-bg)] text-[var(--inv-ink)]"
                    : "text-[var(--ink-secondary)]"
                }`}
              >
                <Circle className="h-3.5 w-3.5" aria-hidden="true" />
                Yuvarlak
              </button>
              <button
                type="button"
                onClick={() => setShape("square")}
                className={`pressable inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold ${
                  shape === "square"
                    ? "bg-[var(--inv-bg)] text-[var(--inv-ink)]"
                    : "text-[var(--ink-secondary)]"
                }`}
              >
                <Square className="h-3.5 w-3.5" aria-hidden="true" />
                Kare
              </button>
            </div>
          </div>

          {imageSrc && (
            <label className="flex w-full items-center gap-3 text-xs text-[var(--ink-secondary)]">
              <span className="shrink-0 font-medium">Yakınlaştırma</span>
              <input
                type="range"
                min={1}
                max={2.6}
                step={0.05}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="w-full accent-[var(--ink-primary)]"
              />
              <span className="font-mono-code tabular-nums w-10 text-right font-semibold">
                {zoom.toFixed(1)}x
              </span>
            </label>
          )}

          {error && (
            <p role="alert" className="w-full text-xs font-medium" style={{ color: "var(--danger-ink)" }}>
              {error}
            </p>
          )}
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-[var(--border-hairline)] pt-3">
          {initialPhoto ? (
            <button
              type="button"
              onClick={() => {
                onRemove();
                onClose();
              }}
              className="btn-subtle pressable inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold"
              style={{ color: "var(--danger-ink)" }}
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Fotoğrafı Kaldır
            </button>
          ) : (
            <span />
          )}
          <div className="flex items-center gap-2">
            <button type="button" onClick={onClose} className="btn-subtle pressable px-3 py-1.5 text-xs font-semibold">
              Vazgeç
            </button>
            <button
              type="button"
              onClick={handleExport}
              disabled={!imageSrc}
              className="btn-ink pressable px-4 py-1.5 text-xs font-bold disabled:opacity-45"
            >
              Kırp ve Uygula
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
