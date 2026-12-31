import {
  FaEnvelope,
  FaGithub,
  FaInstagram,
  FaLinkedin,
  FaPhone,
} from "react-icons/fa";
import { profile } from "@/content/profile";

const LINKS = [
  { label: "Email", value: profile.email, href: `mailto:${profile.email}`, icon: FaEnvelope },
  {
    label: "Phone",
    value: profile.phone,
    href: profile.phone && `tel:${profile.phone.replace(/[^\d+]/g, "")}`,
    icon: FaPhone,
  },
  { label: "GitHub", value: undefined, href: profile.socials.github, icon: FaGithub },
  { label: "LinkedIn", value: undefined, href: profile.socials.linkedin, icon: FaLinkedin },
  { label: "Instagram", value: undefined, href: profile.socials.instagram, icon: FaInstagram },
] as const;

const EXTERNAL_LABELS = new Set(["GitHub", "LinkedIn", "Instagram"]);

export default function ContactApp() {
  return (
    <div className="flex h-full flex-col gap-4 p-6 text-sm">
      <p className="text-[var(--os-fg-muted)]">
        Reach out directly — a contact form is coming in a later phase.
      </p>
      {/* Capped width (not full-bleed flex-col) so these stay button-sized
          instead of stretching edge to edge when the window is maximised. */}
      <div className="flex max-w-xs flex-col gap-2">
        {LINKS.filter((link) => link.href).map((link) => {
          const Icon = link.icon;
          const external = EXTERNAL_LABELS.has(link.label);
          return (
            <a
              key={link.label}
              href={link.href}
              target={external ? "_blank" : undefined}
              rel={external ? "noreferrer" : undefined}
              className="flex items-center gap-2 rounded-md border border-[var(--os-border)] bg-[var(--os-surface)] px-3 py-2 font-medium text-[var(--os-fg)] hover:bg-[var(--os-surface-2)]"
            >
              <Icon aria-hidden="true" className="shrink-0" />
              <span className="flex min-w-0 flex-col truncate">
                {link.label}
                {link.value && (
                  <span className="truncate text-xs font-normal text-[var(--os-fg-muted)]">
                    {link.value}
                  </span>
                )}
              </span>
            </a>
          );
        })}
      </div>
    </div>
  );
}
