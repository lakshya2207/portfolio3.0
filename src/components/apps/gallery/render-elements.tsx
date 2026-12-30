import { getStroke } from "perfect-freehand";
import type { ReactNode } from "react";
import type { Element as PostcardElement } from "@/lib/schemas/postcard";
import { getSvgPathFromStroke } from "./svg-path";
import { StickerGlyph } from "./stickers";

const BRUSH_OPTIONS = { smoothing: 0.5, streamline: 0.5, thinning: 0.6 };

function strokePath(
  element: Extract<PostcardElement, { type: "stroke" }>,
): string {
  const outline = getStroke(element.points, {
    size: element.size,
    ...BRUSH_OPTIONS,
  });
  return getSvgPathFromStroke(outline);
}

function renderDrawable(element: PostcardElement, key: string): ReactNode {
  switch (element.type) {
    case "stroke":
      return <path key={key} d={strokePath(element)} fill={element.color} />;
    case "text":
      return (
        <text
          key={key}
          x={element.x}
          y={element.y}
          fill={element.color}
          fontSize={element.size}
          fontFamily="inherit"
        >
          {element.value}
        </text>
      );
    case "sticker":
      return (
        <g
          key={key}
          transform={`translate(${element.x} ${element.y}) scale(${element.scale})`}
          fill="currentColor"
          color={"#f59e0b"}
        >
          <StickerGlyph id={element.id} />
        </g>
      );
  }
}

// Renders committed postcard elements, in order, applying each eraser stroke
// as an SVG mask over everything drawn before it (SRS 8.3: "Eraser renders
// as a mask"). Later pen strokes are unaffected by an earlier eraser; a
// later eraser masks everything accumulated up to that point, itself
// included in what a further eraser after it could mask.
export function renderDrawingElements(
  elements: readonly PostcardElement[],
): ReactNode {
  let accumulated: ReactNode = null;
  let pendingBatch: ReactNode[] = [];
  let maskCount = 0;

  const flush = () => {
    if (pendingBatch.length === 0) {
      return;
    }
    const batch = (
      <g key={`batch-${maskCount}-${pendingBatch.length}`}>{pendingBatch}</g>
    );
    accumulated = accumulated ? (
      <>
        {accumulated}
        {batch}
      </>
    ) : (
      batch
    );
    pendingBatch = [];
  };

  elements.forEach((element, index) => {
    if (element.type === "stroke" && element.tool === "eraser") {
      flush();
      maskCount += 1;
      const maskId = `postcard-erase-${maskCount}-${index}`;
      accumulated = (
        <g key={maskId} mask={`url(#${maskId})`}>
          <mask id={maskId}>
            <rect x={0} y={0} width="100%" height="100%" fill="white" />
            <path d={strokePath(element)} fill="black" />
          </mask>
          {accumulated}
        </g>
      );
    } else {
      pendingBatch.push(renderDrawable(element, `el-${index}`));
    }
  });
  flush();

  return accumulated;
}
