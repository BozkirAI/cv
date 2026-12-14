import type { CVDocument, SectionId } from "../../types/cv";
import { CV_LABELS } from "../../lib/i18n";

export function normalizeHref(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (/^(https?:|mailto:|tel:)/i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function stripProtocol(raw: string): string {
  return raw.trim().replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "");
}

interface SectionRenderProps {
  doc: CVDocument;
  sectionId: SectionId;
  accent: string;
  variant: "harvard" | "engineering" | "editorial" | "mtal-intern" | "fresh-grad";
}

export function hasSectionContent(doc: CVDocument, id: SectionId): boolean {
  switch (id) {
    case "summary":
      return Boolean(doc.summary.trim());
    case "mtal":
      return Boolean(
        doc.personal.mtalSchool.trim() ||
          doc.personal.mtalField.trim() ||
          doc.personal.mtalWorkshopSkills.trim() ||
          doc.personal.mtalCoordinatorName.trim()
      );
    case "experience":
      return doc.experience.length > 0;
    case "education":
      return doc.education.length > 0;
    case "projects":
      return doc.projects.length > 0;
    case "skills":
      return doc.skills.some((g) => g.items.length > 0);
    case "certificates":
      return doc.certificates.length > 0;
    case "languages":
      return doc.languages.length > 0;
    case "references":
      return doc.references.length > 0;
  }
}

export function CvSectionContent({ doc, sectionId, accent, variant }: SectionRenderProps) {
  const L = CV_LABELS[doc.language];
  const heading = L.sections[sectionId];

  const headingEl = (() => {
    if (variant === "harvard") {
      return (
        <h2
          className="a4-section-heading mb-[4px] border-b pb-[2px] text-[10.5pt] font-bold uppercase tracking-[0.07em]"
          style={{ borderColor: accent, color: accent }}
        >
          {heading}
        </h2>
      );
    }
    if (variant === "engineering") {
      return (
        <div className="mb-[5px] flex items-center gap-2">
          <h2
            className="a4-section-heading shrink-0 text-[9.5pt] font-extrabold uppercase tracking-[0.09em]"
            style={{ color: accent }}
          >
            {heading}
          </h2>
          <span
            className="h-[1px] flex-1 opacity-25"
            style={{ backgroundColor: accent }}
            aria-hidden="true"
          />
        </div>
      );
    }
    if (variant === "mtal-intern") {
      return (
        <h2
          className="a4-section-heading mb-[5px] border-l-[3px] pl-2 text-[10pt] font-extrabold uppercase tracking-[0.06em]"
          style={{ borderColor: accent, color: accent }}
        >
          {heading}
        </h2>
      );
    }
    if (variant === "fresh-grad") {
      return (
        <h2
          className="a4-section-heading mb-[5px] inline-block border-b-2 pb-[1px] text-[10pt] font-bold tracking-[0.02em]"
          style={{ borderColor: accent, color: accent }}
        >
          {heading}
        </h2>
      );
    }
    // editorial
    return (
      <h2
        className="a4-section-heading mb-[5px] border-b border-neutral-300 pb-[2px] text-[9.2pt] font-extrabold uppercase tracking-[0.09em]"
        style={{ color: accent }}
      >
        {heading}
      </h2>
    );
  })();

  switch (sectionId) {
    case "summary":
      if (!doc.summary.trim()) return null;
      return (
        <div className="a4-avoid-break">
          {headingEl}
          <p className="text-[9.3pt] leading-[1.52] text-neutral-800">{doc.summary}</p>
        </div>
      );

    case "mtal":
      if (!hasSectionContent(doc, "mtal")) return null;
      return (
        <div className="a4-avoid-break">
          {headingEl}
          <div className="rounded border border-neutral-200 bg-neutral-50/70 px-3 py-2 text-[9pt] leading-[1.48] text-neutral-800">
            <div className="grid grid-cols-2 gap-x-4 gap-y-1">
              {doc.personal.mtalSchool && (
                <div>
                  <span className="font-bold text-neutral-900">{L.mtal.school}: </span>
                  {doc.personal.mtalSchool}
                </div>
              )}
              {doc.personal.mtalGrade && (
                <div>
                  <span className="font-bold text-neutral-900">{L.mtal.grade}: </span>
                  {doc.personal.mtalGrade}
                </div>
              )}
              {doc.personal.mtalField && (
                <div>
                  <span className="font-bold text-neutral-900">{L.mtal.field}: </span>
                  {doc.personal.mtalField}
                </div>
              )}
              {doc.personal.mtalBranch && (
                <div>
                  <span className="font-bold text-neutral-900">{L.mtal.branch}: </span>
                  {doc.personal.mtalBranch}
                </div>
              )}
            </div>
            {doc.personal.mtalWorkshopSkills && (
              <p className="mt-1.5 border-t border-neutral-200 pt-1.5">
                <span className="font-bold text-neutral-900">{L.mtal.workshopSkills}: </span>
                {doc.personal.mtalWorkshopSkills}
              </p>
            )}
            {doc.personal.mtalCoordinatorName && (
              <p className="mt-1 border-t border-neutral-200 pt-1 text-[8.7pt] text-neutral-700">
                <span className="font-bold text-neutral-900">{L.mtal.coordinator}: </span>
                {doc.personal.mtalCoordinatorName}
                {doc.personal.mtalCoordinatorTitle ? ` (${doc.personal.mtalCoordinatorTitle})` : ""}
                {doc.personal.mtalCoordinatorContact ? ` · ${doc.personal.mtalCoordinatorContact}` : ""}
              </p>
            )}
          </div>
        </div>
      );

    case "experience":
      if (doc.experience.length === 0) return null;
      return (
        <div>
          {headingEl}
          <div className="space-y-2.5">
            {doc.experience.map((exp) => (
              <div key={exp.id} className="a4-avoid-break">
                <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                  <div className="text-[9.6pt] font-bold text-neutral-950">
                    {exp.role}
                    {exp.company ? (
                      <span className="font-semibold text-neutral-700"> · {exp.company}</span>
                    ) : null}
                    {exp.kind === "internship" && (
                      <span
                        className="ml-1.5 inline-block rounded px-1.5 py-[0.5px] text-[7.5pt] font-semibold"
                        style={{
                          backgroundColor: `${accent}14`,
                          color: accent,
                        }}
                      >
                        {L.misc.internshipBadge}
                      </span>
                    )}
                  </div>
                  <div className="a4-mono-meta tabular-nums text-[8.4pt] text-neutral-600">
                    {[
                      exp.startDate &&
                        `${exp.startDate} – ${exp.current ? L.misc.present : exp.endDate}`,
                      exp.location,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </div>
                </div>
                {exp.bullets.filter((b) => b.trim()).length > 0 && (
                  <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[9pt] leading-[1.46] text-neutral-800">
                    {exp.bullets
                      .filter((b) => b.trim())
                      .map((bullet, idx) => (
                        <li key={idx}>{bullet}</li>
                      ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>
      );

    case "education":
      if (doc.education.length === 0) return null;
      return (
        <div>
          {headingEl}
          <div className="space-y-2">
            {doc.education.map((edu) => (
              <div key={edu.id} className="a4-avoid-break">
                <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                  <div className="text-[9.5pt] font-bold text-neutral-950">{edu.school}</div>
                  <div className="a4-mono-meta tabular-nums text-[8.4pt] text-neutral-600">
                    {[edu.startDate && `${edu.startDate} – ${edu.endDate}`, edu.location]
                      .filter(Boolean)
                      .join(" · ")}
                  </div>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-x-2 text-[9pt] text-neutral-700">
                  <span>
                    {[edu.degree, edu.field].filter(Boolean).join(" — ")}
                  </span>
                  {edu.gpa && (
                    <span className="a4-mono-meta tabular-nums text-[8.4pt] font-semibold text-neutral-800">
                      {L.misc.gpa}: {edu.gpa}
                    </span>
                  )}
                </div>
                {edu.highlights && (
                  <p className="mt-0.5 text-[8.6pt] leading-[1.44] text-neutral-600">
                    {edu.highlights}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      );

    case "projects":
      if (doc.projects.length === 0) return null;
      return (
        <div>
          {headingEl}
          <div className="space-y-2.5">
            {doc.projects.map((proj) => (
              <div key={proj.id} className="a4-avoid-break">
                <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                  <div className="text-[9.5pt] font-bold text-neutral-950">
                    {proj.url ? (
                      <a href={normalizeHref(proj.url)} target="_blank" rel="noreferrer">
                        {proj.name}
                      </a>
                    ) : (
                      proj.name
                    )}
                    {proj.role && (
                      <span className="font-normal text-neutral-600"> — {proj.role}</span>
                    )}
                  </div>
                  <div className="a4-mono-meta tabular-nums text-[8.3pt] text-neutral-600">
                    {[proj.startDate, proj.endDate].filter(Boolean).join(" – ")}
                  </div>
                </div>
                {proj.techStack.length > 0 && (
                  <div className="mt-0.5 flex flex-wrap items-center gap-1">
                    {variant === "engineering" ? (
                      proj.techStack.map((t, i) => (
                        <span
                          key={i}
                          className="a4-mono-meta rounded border border-neutral-200 bg-neutral-50 px-1.5 py-[0.5px] text-[7.6pt] font-medium text-neutral-800"
                        >
                          {t}
                        </span>
                      ))
                    ) : (
                      <span className="text-[8.3pt] font-medium text-neutral-600">
                        {proj.techStack.join(" · ")}
                      </span>
                    )}
                    {proj.url && (
                      <a
                        href={normalizeHref(proj.url)}
                        target="_blank"
                        rel="noreferrer"
                        className="ml-1 text-[8pt] underline decoration-neutral-400 underline-offset-2"
                        style={{ color: accent }}
                      >
                        {stripProtocol(proj.url)}
                      </a>
                    )}
                  </div>
                )}
                {proj.bullets.filter((b) => b.trim()).length > 0 && (
                  <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[9pt] leading-[1.46] text-neutral-800">
                    {proj.bullets
                      .filter((b) => b.trim())
                      .map((bullet, idx) => (
                        <li key={idx}>{bullet}</li>
                      ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>
      );

    case "skills":
      if (!doc.skills.some((g) => g.items.length > 0)) return null;
      return (
        <div className="a4-avoid-break">
          {headingEl}
          <div className="space-y-1 text-[9pt] leading-[1.46]">
            {doc.skills
              .filter((g) => g.items.length > 0)
              .map((group) => (
                <div key={group.id}>
                  <span className="font-bold text-neutral-950">{group.category}: </span>
                  <span className="text-neutral-800">{group.items.join(", ")}</span>
                </div>
              ))}
          </div>
        </div>
      );

    case "certificates":
      if (doc.certificates.length === 0) return null;
      return (
        <div className="a4-avoid-break">
          {headingEl}
          <ul className="space-y-1 text-[9pt] leading-[1.44] text-neutral-800">
            {doc.certificates.map((cert) => (
              <li key={cert.id} className="flex flex-wrap items-baseline justify-between gap-x-2">
                <span>
                  <strong className="font-semibold text-neutral-950">
                    {cert.url ? (
                      <a href={normalizeHref(cert.url)} target="_blank" rel="noreferrer">
                        {cert.name}
                      </a>
                    ) : (
                      cert.name
                    )}
                  </strong>
                  {cert.issuer ? ` — ${cert.issuer}` : ""}
                  {cert.credentialId ? (
                    <span className="text-[8.2pt] text-neutral-600">
                      {" "}
                      ({L.misc.credential}: {cert.credentialId})
                    </span>
                  ) : null}
                </span>
                {cert.date && (
                  <span className="a4-mono-meta tabular-nums text-[8.3pt] text-neutral-600">
                    {cert.date}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      );

    case "languages":
      if (doc.languages.length === 0) return null;
      return (
        <div className="a4-avoid-break">
          {headingEl}
          <div className="flex flex-wrap gap-x-5 gap-y-1 text-[9pt] text-neutral-800">
            {doc.languages.map((lang) => (
              <div key={lang.id}>
                <strong className="font-semibold text-neutral-950">{lang.name}:</strong>{" "}
                {lang.level}
              </div>
            ))}
          </div>
        </div>
      );

    case "references":
      if (doc.references.length === 0) return null;
      return (
        <div className="a4-avoid-break">
          {headingEl}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {doc.references.map((ref) => (
              <div key={ref.id} className="text-[8.8pt] leading-[1.42] text-neutral-800">
                <div className="font-bold text-neutral-950">{ref.name}</div>
                <div className="text-neutral-700">
                  {[ref.title, ref.organization].filter(Boolean).join(" · ")}
                </div>
                <div className="text-[8.3pt] text-neutral-600">
                  {ref.email && (
                    <a href={`mailto:${ref.email}`} className="mr-2">
                      {ref.email}
                    </a>
                  )}
                  {ref.phone && <a href={`tel:${ref.phone.replace(/\s+/g, "")}`}>{ref.phone}</a>}
                </div>
              </div>
            ))}
          </div>
        </div>
      );
  }
}
