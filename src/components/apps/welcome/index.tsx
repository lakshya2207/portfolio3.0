import { useSettingsStore } from "@/lib/os/settings-store";

export default function WelcomeApp() {
  const profile = useSettingsStore((s) => s.profile);

  return (
    <div className="flex h-full flex-col gap-4 p-6">
      <h2 className="text-lg font-semibold text-[var(--os-fg)]">
        Welcome
        {profile ? `, ${profile === "work" ? "recruiter" : "friend"}` : ""}.
      </h2>
      <p className="text-sm text-[var(--os-fg-muted)]">
        This is LakshyaOS — a portfolio that works like a desktop. Three things
        to try:
      </p>
      <ul className="flex flex-col gap-2 text-sm text-[var(--os-fg-muted)]">
        <li>• Double-click an icon, or tap it once, to open an app.</li>
        <li>• Drag windows by their title bar, resize from the edges.</li>
        <li>• Switch between Work and Creator from the Start menu.</li>
      </ul>
    </div>
  );
}
