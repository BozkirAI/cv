import { Camera, Plus, QrCode, Sparkles, Trash2 } from "lucide-react";
import type { CVDocument, EditorTabId } from "../../types/cv";

interface EditorFormsProps {
  doc: CVDocument;
  activeTab: Exclude<EditorTabId, "ats">;
  onUpdateDoc: (updater: (prev: CVDocument) => CVDocument) => void;
  onOpenPhotoCropper: () => void;
  onOpenAiRewrite: (bullet: string, roleContext: string) => void;
  onOpenAiCoverLetter: () => void;
}

function FieldLabel({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block text-xs">
      <span className="mb-1 block font-semibold text-[var(--ink-secondary)]">{label}</span>
      {children}
    </label>
  );
}

export function EditorForms({
  doc,
  activeTab,
  onUpdateDoc,
  onOpenPhotoCropper,
  onOpenAiRewrite,
  onOpenAiCoverLetter,
}: EditorFormsProps) {
  const uid = () => `id-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

  if (activeTab === "personal") {
    const p = doc.personal;
    const setField = (key: keyof typeof p, value: string) =>
      onUpdateDoc((prev) => ({ ...prev, personal: { ...prev.personal, [key]: value } }));

    return (
      <div className="space-y-4">
        <div className="surface-card space-y-3 p-4">
          <h2 className="text-sm font-bold">Kişisel ve İletişim Bilgileri</h2>
          <div className="grid grid-cols-1 gap-3 @md:grid-cols-2">
            <FieldLabel label="Ad Soyad">
              <input
                type="text"
                value={p.fullName}
                onChange={(e) => setField("fullName", e.target.value)}
                placeholder="Örn: Kerem Yılmaz"
                className="studio-input"
              />
            </FieldLabel>
            <FieldLabel label="Ünvan / Hedef Rol">
              <input
                type="text"
                value={p.title}
                onChange={(e) => setField("title", e.target.value)}
                placeholder="Örn: Yazılım Geliştirme Stajyeri"
                className="studio-input"
              />
            </FieldLabel>
            <FieldLabel label="E-posta">
              <input
                type="email"
                value={p.email}
                onChange={(e) => setField("email", e.target.value)}
                placeholder="ad.soyad@ornek.com"
                className="studio-input"
              />
            </FieldLabel>
            <FieldLabel label="Telefon">
              <input
                type="tel"
                value={p.phone}
                onChange={(e) => setField("phone", e.target.value)}
                placeholder="+90 5XX XXX XX XX"
                className="studio-input"
              />
            </FieldLabel>
            <FieldLabel label="Şehir / Konum">
              <input
                type="text"
                value={p.location}
                onChange={(e) => setField("location", e.target.value)}
                placeholder="Ankara, Türkiye"
                className="studio-input"
              />
            </FieldLabel>
            <FieldLabel label="Web / Portföy">
              <input
                type="url"
                value={p.website}
                onChange={(e) => setField("website", e.target.value)}
                placeholder="https://ornek.dev"
                className="studio-input"
              />
            </FieldLabel>
            <FieldLabel label="GitHub">
              <input
                type="text"
                value={p.github}
                onChange={(e) => setField("github", e.target.value)}
                placeholder="github.com/kullanici"
                className="studio-input"
              />
            </FieldLabel>
            <FieldLabel label="LinkedIn">
              <input
                type="text"
                value={p.linkedin}
                onChange={(e) => setField("linkedin", e.target.value)}
                placeholder="linkedin.com/in/kullanici"
                className="studio-input"
              />
            </FieldLabel>
          </div>
        </div>

        {/* Photo Cropper & Vector QR Controls */}
        <div className="surface-card space-y-3 p-4">
          <h3 className="text-xs font-bold text-[var(--ink-primary)]">
            Fotoğraf (Yuvarlak/Kare) ve Vektörel Portföy QR Kodu
          </h3>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-3">
            <div className="flex items-center gap-3">
              {p.photoDataUrl ? (
                <img
                  src={p.photoDataUrl}
                  alt="Kırpılmış profil fotoğrafı"
                  width={42}
                  height={42}
                  className={`h-10 w-10 border border-[var(--border-strong)] object-cover ${
                    doc.photoShape === "circle" ? "rounded-full" : "rounded-md"
                  }`}
                />
              ) : (
                <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--surface-page)] text-[var(--ink-muted)]">
                  <Camera className="h-4 w-4" aria-hidden="true" />
                </div>
              )}
              <div className="text-xs">
                <div className="font-semibold">CV Fotoğrafı</div>
                <div className="text-[11px] text-[var(--ink-muted)]">
                  İsteğe bağlı fotoğraflı veya fotoğafsız ATS modu
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold">
                <input
                  type="checkbox"
                  checked={doc.showPhoto}
                  onChange={(e) =>
                    onUpdateDoc((prev) => ({ ...prev, showPhoto: e.target.checked }))
                  }
                  className="accent-[var(--ink-primary)]"
                />
                Göster
              </label>
              <button
                type="button"
                onClick={onOpenPhotoCropper}
                className="btn-subtle pressable inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold"
              >
                <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                {p.photoDataUrl ? "Kırp / Değiştir" : "Fotoğraf Yükle"}
              </button>
            </div>
          </div>

          <div className="space-y-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold">
                <QrCode className="h-4 w-4" aria-hidden="true" />
                Sağ Üst Köşe Vektörel QR Kodu (GitHub / Portföy)
              </div>
              <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold">
                <input
                  type="checkbox"
                  checked={doc.showQr}
                  onChange={(e) =>
                    onUpdateDoc((prev) => ({ ...prev, showQr: e.target.checked }))
                  }
                  className="accent-[var(--ink-primary)]"
                />
                QR Göster
              </label>
            </div>
            {doc.showQr && (
              <input
                type="url"
                value={doc.qrUrl}
                onChange={(e) =>
                  onUpdateDoc((prev) => ({ ...prev, qrUrl: e.target.value }))
                }
                placeholder="https://github.com/kullanici (boşsa GitHub/Web kullanılır)"
                className="studio-input text-xs"
              />
            )}
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === "summary") {
    return (
      <div className="surface-card space-y-3 p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold">Profesyonel Özet</h2>
          <button
            type="button"
            onClick={() => onOpenAiRewrite(doc.summary, doc.personal.title)}
            className="btn-subtle pressable inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Güçlendir
          </button>
        </div>
        <FieldLabel label="2–4 cümlelik somut, hedef role odaklanan özet">
          <textarea
            rows={5}
            value={doc.summary}
            onChange={(e) => onUpdateDoc((prev) => ({ ...prev, summary: e.target.value }))}
            placeholder="Deneyim yılınızı, öne çıkan 3 teknik becerinizi ve hedeflediğiniz rolü kısaca yazın…"
            className="studio-input resize-y"
          />
        </FieldLabel>
      </div>
    );
  }

  if (activeTab === "mtal") {
    const p = doc.personal;
    const setField = (key: keyof typeof p, value: string) =>
      onUpdateDoc((prev) => ({ ...prev, personal: { ...prev.personal, [key]: value } }));

    return (
      <div className="surface-card space-y-3 p-4">
        <div>
          <h2 className="text-sm font-bold">MTAL 12. Sınıf İşletmede Beceri Eğitimi / Staj Bilgileri</h2>
          <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
            MTAL Staj Özel şablonunda öne çıkar; diğer şablonlarda göz ikonuyla açıp kapatabilirsiniz.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-3 @md:grid-cols-2">
          <FieldLabel label="Okul Adı">
            <input
              type="text"
              value={p.mtalSchool}
              onChange={(e) => setField("mtalSchool", e.target.value)}
              placeholder="Atatürk Mesleki ve Teknik Anadolu Lisesi"
              className="studio-input"
            />
          </FieldLabel>
          <FieldLabel label="Sınıf ve Staj Takvimi">
            <input
              type="text"
              value={p.mtalGrade}
              onChange={(e) => setField("mtalGrade", e.target.value)}
              placeholder="12. Sınıf · Haftada 3 Gün"
              className="studio-input"
            />
          </FieldLabel>
          <FieldLabel label="Alan">
            <input
              type="text"
              value={p.mtalField}
              onChange={(e) => setField("mtalField", e.target.value)}
              placeholder="Bilişim Teknolojileri"
              className="studio-input"
            />
          </FieldLabel>
          <FieldLabel label="Dal">
            <input
              type="text"
              value={p.mtalBranch}
              onChange={(e) => setField("mtalBranch", e.target.value)}
              placeholder="Yazılım Geliştirme Dalı"
              className="studio-input"
            />
          </FieldLabel>
        </div>
        <FieldLabel label="Atölye ve Laboratuvar Becerileri">
          <textarea
            rows={3}
            value={p.mtalWorkshopSkills}
            onChange={(e) => setField("mtalWorkshopSkills", e.target.value)}
            placeholder="Okul atölyelerinde uyguladığınız donanım, yazılım, ağ veya mesleki beceriler…"
            className="studio-input resize-y"
          />
        </FieldLabel>
        <div className="grid grid-cols-1 gap-3 border-t border-[var(--border-hairline)] pt-3 @md:grid-cols-3">
          <FieldLabel label="Alan / Koordinatör Öğretmen">
            <input
              type="text"
              value={p.mtalCoordinatorName}
              onChange={(e) => setField("mtalCoordinatorName", e.target.value)}
              placeholder="Öğr. Ahmet Karahan"
              className="studio-input"
            />
          </FieldLabel>
          <FieldLabel label="Görevi">
            <input
              type="text"
              value={p.mtalCoordinatorTitle}
              onChange={(e) => setField("mtalCoordinatorTitle", e.target.value)}
              placeholder="Alan Şefi / Koordinatör"
              className="studio-input"
            />
          </FieldLabel>
          <FieldLabel label="İletişim">
            <input
              type="text"
              value={p.mtalCoordinatorContact}
              onChange={(e) => setField("mtalCoordinatorContact", e.target.value)}
              placeholder="e-posta · okul telefonu"
              className="studio-input"
            />
          </FieldLabel>
        </div>
      </div>
    );
  }

  if (activeTab === "experience") {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold">Deneyim ve Staj</h2>
          <button
            type="button"
            onClick={() =>
              onUpdateDoc((prev) => ({
                ...prev,
                experience: [
                  ...prev.experience,
                  {
                    id: uid(),
                    role: "",
                    company: "",
                    location: "",
                    startDate: "",
                    endDate: "",
                    current: false,
                    kind: "work",
                    bullets: [""],
                  },
                ],
              }))
            }
            className="btn-ink pressable inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Deneyim / Staj Ekle
          </button>
        </div>

        {doc.experience.length === 0 && (
          <div className="surface-card p-5 text-center text-xs text-[var(--ink-secondary)]">
            Henüz deneyim veya staj eklenmedi. Yukarıdaki düğmeyle ilk kaydınızı oluşturun.
          </div>
        )}

        {doc.experience.map((exp, idx) => (
          <div key={exp.id} className="surface-card space-y-3 p-4">
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-2">
              <span className="font-mono-code text-xs font-bold text-[var(--ink-muted)]">
                #{idx + 1} · {exp.role || "Yeni Deneyim"}
              </span>
              <div className="flex items-center gap-2">
                <select
                  aria-label="Deneyim türü"
                  value={exp.kind}
                  onChange={(e) =>
                    onUpdateDoc((prev) => ({
                      ...prev,
                      experience: prev.experience.map((x) =>
                        x.id === exp.id ? { ...x, kind: e.target.value as "work" | "internship" } : x
                      ),
                    }))
                  }
                  className="studio-select-compact"
                >
                  <option value="work">İş Deneyimi</option>
                  <option value="internship">Staj</option>
                </select>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateDoc((prev) => ({
                      ...prev,
                      experience: prev.experience.filter((x) => x.id !== exp.id),
                    }))
                  }
                  aria-label="Bu deneyimi sil"
                  className="btn-subtle pressable inline-flex h-7 w-7 items-center justify-center"
                  style={{ color: "var(--danger-ink)" }}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5 @md:grid-cols-2">
              <FieldLabel label="Pozisyon / Görev">
                <input
                  type="text"
                  value={exp.role}
                  onChange={(e) =>
                    onUpdateDoc((prev) => ({
                      ...prev,
                      experience: prev.experience.map((x) =>
                        x.id === exp.id ? { ...x, role: e.target.value } : x
                      ),
                    }))
                  }
                  className="studio-input"
                />
              </FieldLabel>
              <FieldLabel label="Kurum / Şirket">
                <input
                  type="text"
                  value={exp.company}
                  onChange={(e) =>
                    onUpdateDoc((prev) => ({
                      ...prev,
                      experience: prev.experience.map((x) =>
                        x.id === exp.id ? { ...x, company: e.target.value } : x
                      ),
                    }))
                  }
                  className="studio-input"
                />
              </FieldLabel>
              <FieldLabel label="Başlangıç">
                <input
                  type="text"
                  value={exp.startDate}
                  onChange={(e) =>
                    onUpdateDoc((prev) => ({
                      ...prev,
                      experience: prev.experience.map((x) =>
                        x.id === exp.id ? { ...x, startDate: e.target.value } : x
                      ),
                    }))
                  }
                  placeholder="09.2025"
                  className="studio-input"
                />
              </FieldLabel>
              <FieldLabel label="Bitiş">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    disabled={exp.current}
                    value={exp.endDate}
                    onChange={(e) =>
                      onUpdateDoc((prev) => ({
                        ...prev,
                        experience: prev.experience.map((x) =>
                          x.id === exp.id ? { ...x, endDate: e.target.value } : x
                        ),
                      }))
                    }
                    placeholder="06.2026"
                    className="studio-input disabled:opacity-50"
                  />
                  <label className="inline-flex shrink-0 cursor-pointer items-center gap-1 text-xs">
                    <input
                      type="checkbox"
                      checked={exp.current}
                      onChange={(e) =>
                        onUpdateDoc((prev) => ({
                          ...prev,
                          experience: prev.experience.map((x) =>
                            x.id === exp.id ? { ...x, current: e.target.checked } : x
                          ),
                        }))
                      }
                      className="accent-[var(--ink-primary)]"
                    />
                    Devam
                  </label>
                </div>
              </FieldLabel>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[var(--ink-secondary)]">
                  Başarı ve Sorumluluk Maddeleri
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateDoc((prev) => ({
                      ...prev,
                      experience: prev.experience.map((x) =>
                        x.id === exp.id ? { ...x, bullets: [...x.bullets, ""] } : x
                      ),
                    }))
                  }
                  className="btn-subtle pressable inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold"
                >
                  <Plus className="h-3 w-3" aria-hidden="true" />
                  Madde Ekle
                </button>
              </div>
              {exp.bullets.map((bullet, bIdx) => (
                <div key={bIdx} className="flex items-start gap-1.5">
                  <textarea
                    rows={2}
                    value={bullet}
                    onChange={(e) =>
                      onUpdateDoc((prev) => ({
                        ...prev,
                        experience: prev.experience.map((x) =>
                          x.id === exp.id
                            ? {
                                ...x,
                                bullets: x.bullets.map((b, i) => (i === bIdx ? e.target.value : b)),
                              }
                            : x
                        ),
                      }))
                    }
                    placeholder="Ölçülebilir etkiyle başlayan güçlü bir cümle yazın…"
                    className="studio-input flex-1 resize-y text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => onOpenAiRewrite(bullet, `${exp.role} — ${exp.company}`)}
                    aria-label="Bu maddeyi yapay zeka ile güçlendir"
                    title="ATS eylem fiilleriyle güçlendir"
                    className="btn-subtle pressable inline-flex h-8 w-8 shrink-0 items-center justify-center"
                  >
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateDoc((prev) => ({
                        ...prev,
                        experience: prev.experience.map((x) =>
                          x.id === exp.id
                            ? { ...x, bullets: x.bullets.filter((_, i) => i !== bIdx) }
                            : x
                        ),
                      }))
                    }
                    aria-label="Maddeyi sil"
                    className="btn-subtle pressable inline-flex h-8 w-8 shrink-0 items-center justify-center"
                    style={{ color: "var(--danger-ink)" }}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (activeTab === "education") {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold">Eğitim</h2>
          <button
            type="button"
            onClick={() =>
              onUpdateDoc((prev) => ({
                ...prev,
                education: [
                  ...prev.education,
                  {
                    id: uid(),
                    school: "",
                    degree: "",
                    field: "",
                    location: "",
                    startDate: "",
                    endDate: "",
                    gpa: "",
                    highlights: "",
                  },
                ],
              }))
            }
            className="btn-ink pressable inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Okul Ekle
          </button>
        </div>

        {doc.education.map((edu) => (
          <div key={edu.id} className="surface-card space-y-2.5 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold">{edu.school || "Yeni Eğitim"}</span>
              <button
                type="button"
                onClick={() =>
                  onUpdateDoc((prev) => ({
                    ...prev,
                    education: prev.education.filter((x) => x.id !== edu.id),
                  }))
                }
                aria-label="Eğitim kaydını sil"
                className="btn-subtle pressable inline-flex h-7 w-7 items-center justify-center"
                style={{ color: "var(--danger-ink)" }}
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-2.5 @md:grid-cols-2">
              <FieldLabel label="Okul / Üniversite">
                <input
                  type="text"
                  value={edu.school}
                  onChange={(e) =>
                    onUpdateDoc((prev) => ({
                      ...prev,
                      education: prev.education.map((x) =>
                        x.id === edu.id ? { ...x, school: e.target.value } : x
                      ),
                    }))
                  }
                  className="studio-input"
                />
              </FieldLabel>
              <FieldLabel label="Derece">
                <input
                  type="text"
                  value={edu.degree}
                  onChange={(e) =>
                    onUpdateDoc((prev) => ({
                      ...prev,
                      education: prev.education.map((x) =>
                        x.id === edu.id ? { ...x, degree: e.target.value } : x
                      ),
                    }))
                  }
                  placeholder="Lisans / MTAL Lise"
                  className="studio-input"
                />
              </FieldLabel>
              <FieldLabel label="Bölüm / Alan ve Dal">
                <input
                  type="text"
                  value={edu.field}
                  onChange={(e) =>
                    onUpdateDoc((prev) => ({
                      ...prev,
                      education: prev.education.map((x) =>
                        x.id === edu.id ? { ...x, field: e.target.value } : x
                      ),
                    }))
                  }
                  className="studio-input"
                />
              </FieldLabel>
              <FieldLabel label="Not Ortalaması (İsteğe bağlı)">
                <input
                  type="text"
                  value={edu.gpa}
                  onChange={(e) =>
                    onUpdateDoc((prev) => ({
                      ...prev,
                      education: prev.education.map((x) =>
                        x.id === edu.id ? { ...x, gpa: e.target.value } : x
                      ),
                    }))
                  }
                  placeholder="3.45 / 4.00 veya 91 / 100"
                  className="studio-input"
                />
              </FieldLabel>
              <FieldLabel label="Başlangıç Yılı">
                <input
                  type="text"
                  value={edu.startDate}
                  onChange={(e) =>
                    onUpdateDoc((prev) => ({
                      ...prev,
                      education: prev.education.map((x) =>
                        x.id === edu.id ? { ...x, startDate: e.target.value } : x
                      ),
                    }))
                  }
                  className="studio-input"
                />
              </FieldLabel>
              <FieldLabel label="Mezuniyet Yılı">
                <input
                  type="text"
                  value={edu.endDate}
                  onChange={(e) =>
                    onUpdateDoc((prev) => ({
                      ...prev,
                      education: prev.education.map((x) =>
                        x.id === edu.id ? { ...x, endDate: e.target.value } : x
                      ),
                    }))
                  }
                  className="studio-input"
                />
              </FieldLabel>
            </div>
            <FieldLabel label="Öne Çıkan Dersler / Başarılar">
              <input
                type="text"
                value={edu.highlights}
                onChange={(e) =>
                  onUpdateDoc((prev) => ({
                    ...prev,
                    education: prev.education.map((x) =>
                      x.id === edu.id ? { ...x, highlights: e.target.value } : x
                    ),
                  }))
                }
                className="studio-input"
              />
            </FieldLabel>
          </div>
        ))}
      </div>
    );
  }

  if (activeTab === "projects") {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold">Projeler ve Açık Kaynak</h2>
          <button
            type="button"
            onClick={() =>
              onUpdateDoc((prev) => ({
                ...prev,
                projects: [
                  ...prev.projects,
                  {
                    id: uid(),
                    name: "",
                    role: "",
                    url: "",
                    techStack: [],
                    startDate: "",
                    endDate: "",
                    bullets: [""],
                  },
                ],
              }))
            }
            className="btn-ink pressable inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Proje Ekle
          </button>
        </div>

        {doc.projects.map((proj) => (
          <div key={proj.id} className="surface-card space-y-2.5 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold">{proj.name || "Yeni Proje"}</span>
              <button
                type="button"
                onClick={() =>
                  onUpdateDoc((prev) => ({
                    ...prev,
                    projects: prev.projects.filter((x) => x.id !== proj.id),
                  }))
                }
                aria-label="Projeyi sil"
                className="btn-subtle pressable inline-flex h-7 w-7 items-center justify-center"
                style={{ color: "var(--danger-ink)" }}
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-2.5 @md:grid-cols-2">
              <FieldLabel label="Proje Adı">
                <input
                  type="text"
                  value={proj.name}
                  onChange={(e) =>
                    onUpdateDoc((prev) => ({
                      ...prev,
                      projects: prev.projects.map((x) =>
                        x.id === proj.id ? { ...x, name: e.target.value } : x
                      ),
                    }))
                  }
                  className="studio-input"
                />
              </FieldLabel>
              <FieldLabel label="Rol">
                <input
                  type="text"
                  value={proj.role}
                  onChange={(e) =>
                    onUpdateDoc((prev) => ({
                      ...prev,
                      projects: prev.projects.map((x) =>
                        x.id === proj.id ? { ...x, role: e.target.value } : x
                      ),
                    }))
                  }
                  className="studio-input"
                />
              </FieldLabel>
              <FieldLabel label="GitHub / Canlı Bağlantı">
                <input
                  type="url"
                  value={proj.url}
                  onChange={(e) =>
                    onUpdateDoc((prev) => ({
                      ...prev,
                      projects: prev.projects.map((x) =>
                        x.id === proj.id ? { ...x, url: e.target.value } : x
                      ),
                    }))
                  }
                  className="studio-input"
                />
              </FieldLabel>
              <FieldLabel label="Teknolojiler (virgülle ayırın)">
                <input
                  type="text"
                  value={proj.techStack.join(", ")}
                  onChange={(e) =>
                    onUpdateDoc((prev) => ({
                      ...prev,
                      projects: prev.projects.map((x) =>
                        x.id === proj.id
                          ? {
                              ...x,
                              techStack: e.target.value
                                .split(",")
                                .map((t) => t.trim())
                                .filter(Boolean),
                            }
                          : x
                      ),
                    }))
                  }
                  placeholder="TypeScript, React, SQL Server"
                  className="studio-input"
                />
              </FieldLabel>
            </div>
            <div className="space-y-1.5">
              {proj.bullets.map((b, bIdx) => (
                <div key={bIdx} className="flex items-start gap-1.5">
                  <textarea
                    rows={2}
                    value={b}
                    onChange={(e) =>
                      onUpdateDoc((prev) => ({
                        ...prev,
                        projects: prev.projects.map((x) =>
                          x.id === proj.id
                            ? {
                                ...x,
                                bullets: x.bullets.map((it, i) => (i === bIdx ? e.target.value : it)),
                              }
                            : x
                        ),
                      }))
                    }
                    className="studio-input flex-1 resize-y text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => onOpenAiRewrite(b, proj.name)}
                    aria-label="Proje maddesini güçlendir"
                    className="btn-subtle pressable inline-flex h-8 w-8 shrink-0 items-center justify-center"
                  >
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  onUpdateDoc((prev) => ({
                    ...prev,
                    projects: prev.projects.map((x) =>
                      x.id === proj.id ? { ...x, bullets: [...x.bullets, ""] } : x
                    ),
                  }))
                }
                className="btn-subtle pressable inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold"
              >
                <Plus className="h-3 w-3" aria-hidden="true" />
                Proje Maddesi Ekle
              </button>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (activeTab === "skills") {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold">Teknik ve Sosyal Beceriler</h2>
          <button
            type="button"
            onClick={() =>
              onUpdateDoc((prev) => ({
                ...prev,
                skills: [...prev.skills, { id: uid(), category: "Yeni Kategori", items: [] }],
              }))
            }
            className="btn-ink pressable inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Grup Ekle
          </button>
        </div>

        {doc.skills.map((group) => (
          <div key={group.id} className="surface-card space-y-2.5 p-4">
            <div className="flex items-center gap-2">
              <input
                type="text"
                aria-label="Beceri kategorisi"
                value={group.category}
                onChange={(e) =>
                  onUpdateDoc((prev) => ({
                    ...prev,
                    skills: prev.skills.map((g) =>
                      g.id === group.id ? { ...g, category: e.target.value } : g
                    ),
                  }))
                }
                className="studio-input font-semibold"
              />
              <button
                type="button"
                onClick={() =>
                  onUpdateDoc((prev) => ({
                    ...prev,
                    skills: prev.skills.filter((g) => g.id !== group.id),
                  }))
                }
                aria-label="Beceri grubunu sil"
                className="btn-subtle pressable inline-flex h-8 w-8 shrink-0 items-center justify-center"
                style={{ color: "var(--danger-ink)" }}
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
            <FieldLabel label="Beceriler (virgülle ayırın)">
              <input
                type="text"
                value={group.items.join(", ")}
                onChange={(e) =>
                  onUpdateDoc((prev) => ({
                    ...prev,
                    skills: prev.skills.map((g) =>
                      g.id === group.id
                        ? {
                            ...g,
                            items: e.target.value
                              .split(",")
                              .map((s) => s.trim())
                              .filter(Boolean),
                          }
                        : g
                    ),
                  }))
                }
                placeholder="TypeScript, React, SQL Server, Git"
                className="studio-input"
              />
            </FieldLabel>
          </div>
        ))}
      </div>
    );
  }

  if (activeTab === "certificates") {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold">Sertifikalar</h2>
          <button
            type="button"
            onClick={() =>
              onUpdateDoc((prev) => ({
                ...prev,
                certificates: [
                  ...prev.certificates,
                  { id: uid(), name: "", issuer: "", date: "", credentialId: "", url: "" },
                ],
              }))
            }
            className="btn-ink pressable inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Sertifika Ekle
          </button>
        </div>

        {doc.certificates.map((cert) => (
          <div key={cert.id} className="surface-card space-y-2.5 p-4">
            <div className="grid grid-cols-1 gap-2.5 @md:grid-cols-2">
              <FieldLabel label="Sertifika Adı">
                <input
                  type="text"
                  value={cert.name}
                  onChange={(e) =>
                    onUpdateDoc((prev) => ({
                      ...prev,
                      certificates: prev.certificates.map((c) =>
                        c.id === cert.id ? { ...c, name: e.target.value } : c
                      ),
                    }))
                  }
                  className="studio-input"
                />
              </FieldLabel>
              <FieldLabel label="Veren Kurum">
                <input
                  type="text"
                  value={cert.issuer}
                  onChange={(e) =>
                    onUpdateDoc((prev) => ({
                      ...prev,
                      certificates: prev.certificates.map((c) =>
                        c.id === cert.id ? { ...c, issuer: e.target.value } : c
                      ),
                    }))
                  }
                  className="studio-input"
                />
              </FieldLabel>
              <FieldLabel label="Tarih">
                <input
                  type="text"
                  value={cert.date}
                  onChange={(e) =>
                    onUpdateDoc((prev) => ({
                      ...prev,
                      certificates: prev.certificates.map((c) =>
                        c.id === cert.id ? { ...c, date: e.target.value } : c
                      ),
                    }))
                  }
                  className="studio-input"
                />
              </FieldLabel>
              <FieldLabel label="Belge No">
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={cert.credentialId}
                    onChange={(e) =>
                      onUpdateDoc((prev) => ({
                        ...prev,
                        certificates: prev.certificates.map((c) =>
                          c.id === cert.id ? { ...c, credentialId: e.target.value } : c
                        ),
                      }))
                    }
                    className="studio-input flex-1"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateDoc((prev) => ({
                        ...prev,
                        certificates: prev.certificates.filter((c) => c.id !== cert.id),
                      }))
                    }
                    aria-label="Sertifikayı sil"
                    className="btn-subtle pressable inline-flex h-9 w-9 shrink-0 items-center justify-center"
                    style={{ color: "var(--danger-ink)" }}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </FieldLabel>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (activeTab === "languages") {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold">Yabancı Dil</h2>
          <button
            type="button"
            onClick={() =>
              onUpdateDoc((prev) => ({
                ...prev,
                languages: [...prev.languages, { id: uid(), name: "", level: "" }],
              }))
            }
            className="btn-ink pressable inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Dil Ekle
          </button>
        </div>
        {doc.languages.map((lang) => (
          <div key={lang.id} className="surface-card flex flex-wrap items-center gap-2 p-3">
            <input
              type="text"
              aria-label="Dil adı"
              value={lang.name}
              onChange={(e) =>
                onUpdateDoc((prev) => ({
                  ...prev,
                  languages: prev.languages.map((l) =>
                    l.id === lang.id ? { ...l, name: e.target.value } : l
                  ),
                }))
              }
              placeholder="İngilizce"
              className="studio-input flex-1"
            />
            <input
              type="text"
              aria-label="Dil düzeyi"
              value={lang.level}
              onChange={(e) =>
                onUpdateDoc((prev) => ({
                  ...prev,
                  languages: prev.languages.map((l) =>
                    l.id === lang.id ? { ...l, level: e.target.value } : l
                  ),
                }))
              }
              placeholder="B2 — Üst Orta"
              className="studio-input flex-[1.4]"
            />
            <button
              type="button"
              onClick={() =>
                onUpdateDoc((prev) => ({
                  ...prev,
                  languages: prev.languages.filter((l) => l.id !== lang.id),
                }))
              }
              aria-label="Dili sil"
              className="btn-subtle pressable inline-flex h-9 w-9 shrink-0 items-center justify-center"
              style={{ color: "var(--danger-ink)" }}
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
    );
  }

  if (activeTab === "references") {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold">Referanslar</h2>
          <button
            type="button"
            onClick={() =>
              onUpdateDoc((prev) => ({
                ...prev,
                references: [
                  ...prev.references,
                  { id: uid(), name: "", title: "", organization: "", email: "", phone: "", relation: "" },
                ],
              }))
            }
            className="btn-ink pressable inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Referans Ekle
          </button>
        </div>
        {doc.references.map((ref) => (
          <div key={ref.id} className="surface-card space-y-2.5 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold">{ref.name || "Yeni Referans"}</span>
              <button
                type="button"
                onClick={() =>
                  onUpdateDoc((prev) => ({
                    ...prev,
                    references: prev.references.filter((r) => r.id !== ref.id),
                  }))
                }
                aria-label="Referansı sil"
                className="btn-subtle pressable inline-flex h-7 w-7 items-center justify-center"
                style={{ color: "var(--danger-ink)" }}
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-2.5 @md:grid-cols-2">
              <FieldLabel label="Ad Soyad">
                <input
                  type="text"
                  value={ref.name}
                  onChange={(e) =>
                    onUpdateDoc((prev) => ({
                      ...prev,
                      references: prev.references.map((r) =>
                        r.id === ref.id ? { ...r, name: e.target.value } : r
                      ),
                    }))
                  }
                  className="studio-input"
                />
              </FieldLabel>
              <FieldLabel label="Ünvan">
                <input
                  type="text"
                  value={ref.title}
                  onChange={(e) =>
                    onUpdateDoc((prev) => ({
                      ...prev,
                      references: prev.references.map((r) =>
                        r.id === ref.id ? { ...r, title: e.target.value } : r
                      ),
                    }))
                  }
                  className="studio-input"
                />
              </FieldLabel>
              <FieldLabel label="Kurum / Okul">
                <input
                  type="text"
                  value={ref.organization}
                  onChange={(e) =>
                    onUpdateDoc((prev) => ({
                      ...prev,
                      references: prev.references.map((r) =>
                        r.id === ref.id ? { ...r, organization: e.target.value } : r
                      ),
                    }))
                  }
                  className="studio-input"
                />
              </FieldLabel>
              <FieldLabel label="E-posta / Telefon">
                <input
                  type="text"
                  value={ref.email}
                  onChange={(e) =>
                    onUpdateDoc((prev) => ({
                      ...prev,
                      references: prev.references.map((r) =>
                        r.id === ref.id ? { ...r, email: e.target.value } : r
                      ),
                    }))
                  }
                  placeholder="referans@kurum.com"
                  className="studio-input"
                />
              </FieldLabel>
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Cover letter form
  const cl = doc.coverLetter;
  const setCl = (key: keyof typeof cl, value: string | string[]) =>
    onUpdateDoc((prev) => ({ ...prev, coverLetter: { ...prev.coverLetter, [key]: value } }));

  return (
    <div className="surface-card space-y-3 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold">Uyumlu Ön Yazı (Cover Letter)</h2>
          <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
            Seçili CV şablonunuzla aynı başlık, tipografi ve vurgu rengini otomatik taşır.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenAiCoverLetter}
          className="btn-ink pressable inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold"
        >
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          İlana Özel Taslak Üret
        </button>
      </div>

      <div className="grid grid-cols-1 gap-2.5 @md:grid-cols-2">
        <FieldLabel label="Alıcı / Birim">
          <input
            type="text"
            value={cl.recipientName}
            onChange={(e) => setCl("recipientName", e.target.value)}
            className="studio-input"
          />
        </FieldLabel>
        <FieldLabel label="Tarih">
          <input
            type="text"
            value={cl.date}
            onChange={(e) => setCl("date", e.target.value)}
            className="studio-input"
          />
        </FieldLabel>
        <FieldLabel label="Şirket / Kurum Adı">
          <input
            type="text"
            value={cl.companyName}
            onChange={(e) => setCl("companyName", e.target.value)}
            className="studio-input"
          />
        </FieldLabel>
        <FieldLabel label="Kurum Adresi / Şehir">
          <input
            type="text"
            value={cl.companyAddress}
            onChange={(e) => setCl("companyAddress", e.target.value)}
            className="studio-input"
          />
        </FieldLabel>
      </div>

      <FieldLabel label="Başvuru Konusu">
        <input
          type="text"
          value={cl.subject}
          onChange={(e) => setCl("subject", e.target.value)}
          className="studio-input"
        />
      </FieldLabel>

      <FieldLabel label="Hitap">
        <input
          type="text"
          value={cl.salutation}
          onChange={(e) => setCl("salutation", e.target.value)}
          className="studio-input"
        />
      </FieldLabel>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-[var(--ink-secondary)]">Gövde Paragrafları</span>
          <button
            type="button"
            onClick={() => setCl("paragraphs", [...cl.paragraphs, ""])}
            className="btn-subtle pressable inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold"
          >
            <Plus className="h-3 w-3" aria-hidden="true" />
            Paragraf Ekle
          </button>
        </div>
        {cl.paragraphs.map((para, idx) => (
          <div key={idx} className="flex items-start gap-1.5">
            <textarea
              rows={3}
              value={para}
              onChange={(e) =>
                setCl(
                  "paragraphs",
                  cl.paragraphs.map((p, i) => (i === idx ? e.target.value : p))
                )
              }
              className="studio-input flex-1 resize-y text-xs leading-relaxed"
            />
            {cl.paragraphs.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setCl(
                    "paragraphs",
                    cl.paragraphs.filter((_, i) => i !== idx)
                  )
                }
                aria-label="Paragrafı sil"
                className="btn-subtle pressable inline-flex h-8 w-8 shrink-0 items-center justify-center"
                style={{ color: "var(--danger-ink)" }}
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        ))}
      </div>

      <FieldLabel label="Kapanış">
        <input
          type="text"
          value={cl.closing}
          onChange={(e) => setCl("closing", e.target.value)}
          className="studio-input"
        />
      </FieldLabel>
    </div>
  );
}
