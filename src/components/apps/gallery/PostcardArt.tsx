import type { Drawing } from "@/lib/schemas/postcard";
import { renderDrawingElements } from "./render-elements";

// Read-only render of a committed drawing: used in the composer's preview
// step and in the gallery wall/widget, so the exact same element-to-SVG
// logic as the live canvas is reused rather than duplicated.
export function PostcardArt({
  drawing,
  className,
  id,
}: {
  drawing: Drawing;
  className?: string;
  id?: string;
}) {
  return (
    <svg
      id={id}
      viewBox={`0 0 ${drawing.width} ${drawing.height}`}
      className={className}
      role="img"
      aria-label="Postcard drawing"
    >
      <rect
        x={0}
        y={0}
        width={drawing.width}
        height={drawing.height}
        fill="white"
      />
      {renderDrawingElements(drawing.elements)}
    </svg>
  );
}
