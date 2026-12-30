"use client";

import { useState } from "react";
import { useWindowStore } from "@/lib/os/window-store";
import { projects } from "@/content/projects";

interface FileEntry {
  name: string;
  appId: string;
}

interface FolderEntry {
  name: string;
  files: FileEntry[];
}

// Sketches and Music fold in once Phase 4 (Creator side) is actually built;
// they're deliberately left out of the tree while that phase is deferred,
// matching the hidden desktop icons for those apps.
const FOLDERS: FolderEntry[] = [
  {
    name: "Projects",
    files: projects.map((project) => ({
      name: `${project.name}.project`,
      appId: "projects",
    })),
  },
  {
    name: "Resume",
    files: [{ name: "Resume.pdf", appId: "resume" }],
  },
];

export default function FilesApp() {
  const open = useWindowStore((s) => s.open);
  const [expanded, setExpanded] = useState<Set<string>>(
    () => new Set(FOLDERS.map((f) => f.name)),
  );

  function toggle(name: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(name)) {
        next.delete(name);
      } else {
        next.add(name);
      }
      return next;
    });
  }

  return (
    <div className="h-full overflow-y-auto p-3 text-sm">
      <ul className="flex flex-col gap-1">
        {FOLDERS.map((folder) => (
          <li key={folder.name}>
            <button
              type="button"
              onClick={() => toggle(folder.name)}
              aria-expanded={expanded.has(folder.name)}
              className="flex w-full items-center gap-2 rounded-md px-2 py-1 text-left font-medium text-[var(--os-fg)] hover:bg-[var(--os-surface-2)]"
            >
              <span aria-hidden="true">
                {expanded.has(folder.name) ? "📂" : "📁"}
              </span>
              {folder.name}
            </button>
            {expanded.has(folder.name) && (
              <ul className="ml-6 flex flex-col gap-1">
                {folder.files.length === 0 ? (
                  <li className="px-2 py-1 text-xs text-[var(--os-fg-muted)]">
                    Empty
                  </li>
                ) : (
                  folder.files.map((file) => (
                    <li key={file.name}>
                      <button
                        type="button"
                        onClick={() => open(file.appId)}
                        className="flex w-full items-center gap-2 rounded-md px-2 py-1 text-left text-[var(--os-fg)] hover:bg-[var(--os-surface-2)]"
                      >
                        <span aria-hidden="true">📄</span>
                        {file.name}
                      </button>
                    </li>
                  ))
                )}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
