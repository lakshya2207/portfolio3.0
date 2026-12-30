"use client";

import { useState } from "react";
import { PostcardComposer } from "./PostcardComposer";
import { GalleryWall } from "./GalleryWall";
import { loadPostcardDraft } from "./draft";

/** True once Paint's "Send as postcard" has handed over a drawing. */
function hasHandedOffDrawing(): boolean {
  return loadPostcardDraft().elements.length > 0;
}

export default function GalleryApp() {
  const [view, setView] = useState<"wall" | "compose">(() =>
    hasHandedOffDrawing() ? "compose" : "wall",
  );

  if (view === "compose") {
    return <PostcardComposer onDone={() => setView("wall")} />;
  }

  return <GalleryWall onDraw={() => setView("compose")} />;
}
