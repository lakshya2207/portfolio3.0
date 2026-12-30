"use client";

import { useState } from "react";
import { PostcardComposer } from "./PostcardComposer";
import { GalleryWall } from "./GalleryWall";

export default function GalleryApp() {
  const [view, setView] = useState<"wall" | "compose">("wall");

  if (view === "compose") {
    return <PostcardComposer onDone={() => setView("wall")} />;
  }

  return <GalleryWall onDraw={() => setView("compose")} />;
}
