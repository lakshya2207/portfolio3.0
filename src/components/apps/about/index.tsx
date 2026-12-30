import { profile } from "@/content/profile";
import { skills } from "@/content/skills";
import { experience, education } from "@/content/experience";

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-xs font-semibold tracking-wide text-[var(--os-fg-muted)] uppercase">
        {title}
      </h3>
      {children}
    </section>
  );
}

export default function AboutApp() {
  return (
    <div className="flex h-full flex-col gap-5 overflow-y-auto p-6 text-sm">
      <div className="flex items-center gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element -- small
            local asset; next/image's optimizer needs sharp, unavailable in
            this Cloudflare Workers build. */}
        <img
          src={profile.photo}
          alt={profile.name}
          width={72}
          height={72}
          className="h-[72px] w-[72px] rounded-full object-cover ring-1 ring-[var(--os-border)]"
        />
        <div>
          <h2 className="text-lg font-semibold text-[var(--os-fg)]">
            {profile.name}
          </h2>
          <p className="text-sm text-[var(--os-fg-muted)]">
            {profile.headline}
          </p>
        </div>
      </div>

      <p className="text-sm whitespace-pre-line text-[var(--os-fg)]">
        {profile.shortBio}
      </p>

      <Section title="Skills">
        <div className="flex flex-col gap-3">
          {skills.map((group) => (
            <div key={group.category}>
              <p className="mb-1 text-xs font-medium text-[var(--os-fg)]">
                {group.category}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {group.items.map((item) => (
                  <span
                    key={item}
                    className="rounded-full bg-[var(--os-surface-2)] px-2.5 py-1 text-xs text-[var(--os-fg-muted)]"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Experience">
        <div className="flex flex-col gap-3">
          {experience.map((entry, i) => (
            <div key={i}>
              <p className="text-sm font-medium text-[var(--os-fg)]">
                {entry.role} &middot; {entry.org}
              </p>
              <p className="text-xs text-[var(--os-fg-muted)]">
                {entry.start} &ndash; {entry.end ?? "Present"}
                {entry.location ? ` \u00b7 ${entry.location}` : ""}
              </p>
              <p className="mt-1 text-xs text-[var(--os-fg-muted)]">
                {entry.summary}
              </p>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Education">
        <div className="flex flex-col gap-2">
          {education.map((entry, i) => (
            <div key={i}>
              <p className="text-sm font-medium text-[var(--os-fg)]">
                {entry.school}
              </p>
              <p className="text-xs text-[var(--os-fg-muted)]">
                {entry.credential} &middot; {entry.start}
                {entry.end ? ` \u2013 ${entry.end}` : ""}
                {entry.location ? ` \u00b7 ${entry.location}` : ""}
              </p>
            </div>
          ))}
        </div>
      </Section>
    </div>
  );
}
