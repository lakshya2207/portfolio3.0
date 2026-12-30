import type { Metadata } from "next";
import { profile } from "@/content/profile";
import { skills } from "@/content/skills";
import { experience, education } from "@/content/experience";

export const metadata: Metadata = {
  title: `Resume — ${profile.name}`,
  description: profile.headline,
};

export default function ResumePage() {
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-8 p-8 text-[var(--os-fg)]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">{profile.name}</h1>
          <p className="text-sm text-[var(--os-fg-muted)]">
            {profile.headline}
          </p>
        </div>
        <a
          href="/resume.pdf"
          download
          className="rounded-lg border border-[var(--os-border)] bg-[var(--os-surface)] px-4 py-2 text-sm font-medium hover:bg-[var(--os-surface-2)]"
        >
          Download PDF
        </a>
      </div>

      <p className="text-sm whitespace-pre-line">{profile.shortBio}</p>

      <section>
        <h2 className="mb-2 text-xs font-semibold tracking-wide text-[var(--os-fg-muted)] uppercase">
          Skills
        </h2>
        <div className="flex flex-col gap-2">
          {skills.map((group) => (
            <p key={group.category} className="text-sm">
              <span className="font-medium">{group.category}:</span>{" "}
              <span className="text-[var(--os-fg-muted)]">
                {group.items.join(", ")}
              </span>
            </p>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-2 text-xs font-semibold tracking-wide text-[var(--os-fg-muted)] uppercase">
          Experience
        </h2>
        <div className="flex flex-col gap-4">
          {experience.map((entry, i) => (
            <div key={i}>
              <p className="text-sm font-medium">
                {entry.role} &middot; {entry.org}
              </p>
              <p className="text-xs text-[var(--os-fg-muted)]">
                {entry.start} &ndash; {entry.end ?? "Present"}
                {entry.location ? ` \u00b7 ${entry.location}` : ""}
              </p>
              <p className="mt-1 text-sm">{entry.summary}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-2 text-xs font-semibold tracking-wide text-[var(--os-fg-muted)] uppercase">
          Education
        </h2>
        <div className="flex flex-col gap-2">
          {education.map((entry, i) => (
            <p key={i} className="text-sm">
              <span className="font-medium">{entry.school}</span> &middot;{" "}
              {entry.credential} &middot; {entry.start}
              {entry.end ? `\u2013${entry.end}` : ""}
              {entry.location ? ` \u00b7 ${entry.location}` : ""}
            </p>
          ))}
        </div>
      </section>
    </main>
  );
}
