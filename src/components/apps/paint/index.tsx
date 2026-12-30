"use client";

import { useState } from "react";
import { useWindowStore } from "@/lib/os/window-store";
import {
  DRAWING_HEIGHT,
  DRAWING_WIDTH,
  type Drawing,
  type Element as PostcardElement,
} from "@/lib/schemas/postcard";
import { Canvas } from "@/components/apps/gallery/Canvas";
import { PostcardArt } from "@/components/apps/gallery/PostcardArt";
import { downloadSvgAsPng } from "@/components/apps/gallery/export-png";
import {
  emptyPostcardDraft,
  savePostcardDraft,
} from "@/components/apps/gallery/draft";

const EXPORT_SVG_ID = "paint-export-svg";

export default function PaintApp() {
  const [elements, setElements] = useState<PostcardElement[]>([]);
  const open = useWindowStore((s) => s.open);

  const drawing: Drawing = {
    v: 1,
    width: DRAWING_WIDTH,
    height: DRAWING_HEIGHT,
    elements,
  };
  const isEmpty = elements.length === 0;

  function savePng() {
    downloadSvgAsPng(EXPORT_SVG_ID, "doodle.png");
  }

  function sendAsPostcard() {
    savePostcardDraft({ ...emptyPostcardDraft(), elements });
    open("gallery");
  }

  return (
    <div className="flex h-full flex-col gap-3 p-4">
      <div className="min-h-0 flex-1">
        <Canvas elements={elements} onChange={setElements} />
      </div>
      {/* Off-screen, kept in the DOM only so Save PNG has an SVG to
          rasterize; serialization doesn't need it to be visible. */}
      <PostcardArt drawing={drawing} id={EXPORT_SVG_ID} className="hidden" />
      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={savePng}
          disabled={isEmpty}
          className="rounded-md border border-[var(--os-border)] px-4 py-2 text-sm text-[var(--os-fg)] disabled:opacity-40"
        >
          Save PNG
        </button>
        <button
          type="button"
          onClick={sendAsPostcard}
          disabled={isEmpty}
          className="rounded-md bg-[var(--os-accent)] px-4 py-2 text-sm text-[var(--os-accent-fg)] disabled:opacity-40"
        >
          Send as postcard
        </button>
      </div>
    </div>
  );
}
