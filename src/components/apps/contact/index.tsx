import { profile } from "@/content/profile";

const LINKS = [
  { label: "Email", href: `mailto:${profile.email}`, icon: "\u2709\ufe0f" },
  { label: "GitHub", href: profile.socials.github, icon: "\ud83d\udc19" },
  { label: "LinkedIn", href: profile.socials.linkedin, icon: "\ud83d\udcbc" },
  { label: "Instagram", href: profile.socials.instagram, icon: "\ud83d\udcf7" },
] as const;

export default function ContactApp() {
  return (
    <div className="flex h-full flex-col gap-4 p-6 text-sm">
      <p className="text-[var(--os-fg-muted)]">
        Reach out directly — a contact form is coming in a later phase.
      </p>
      <div className="flex flex-col gap-2">
        {LINKS.filter((link) => link.href).map((link) => (
          <a
            key={link.label}
            href={link.href}
            target={link.label === "Email" ? undefined : "_blank"}
            rel={link.label === "Email" ? undefined : "noreferrer"}
            className="flex items-center gap-2 rounded-md border border-[var(--os-border)] bg-[var(--os-surface)] px-3 py-2 font-medium text-[var(--os-fg)] hover:bg-[var(--os-surface-2)]"
          >
            <span aria-hidden="true">{link.icon}</span>
            {link.label}
          </a>
        ))}
      </div>
    </div>
  );
}
