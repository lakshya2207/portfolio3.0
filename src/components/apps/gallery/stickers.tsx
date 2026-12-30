import type { StickerId } from "@/lib/schemas/postcard";

// Small original shapes (not copied from any icon set) for the postcard
// sticker tool. Each is drawn in a 24x24 box centered on the origin so it
// can be placed and scaled uniformly on the canvas.
export function StickerGlyph({ id }: { id: StickerId }) {
  switch (id) {
    case "star":
      return (
        <path d="M0 -10 L2.9 -3.1 L10 -3.1 L4.1 1.6 L6.5 9 L0 4.5 L-6.5 9 L-4.1 1.6 L-10 -3.1 L-2.9 -3.1 Z" />
      );
    case "heart":
      return (
        <path d="M0 8 C-8 1 -9 -6 -3.5 -8 C-1 -9 0 -6.5 0 -5 C0 -6.5 1 -9 3.5 -8 C9 -6 8 1 0 8 Z" />
      );
    case "smiley":
      return (
        <g>
          <circle r="9" fill="currentColor" />
          <circle cx="-3.2" cy="-2.5" r="1.4" fill="white" />
          <circle cx="3.2" cy="-2.5" r="1.4" fill="white" />
          <path
            d="M-4.5 2.5 Q0 7 4.5 2.5"
            stroke="white"
            strokeWidth="1.4"
            fill="none"
            strokeLinecap="round"
          />
        </g>
      );
    case "sparkle":
      return (
        <path d="M0 -9 L1.6 -1.6 L9 0 L1.6 1.6 L0 9 L-1.6 1.6 L-9 0 L-1.6 -1.6 Z" />
      );
    default:
      return null;
  }
}

export const STICKER_LABELS: Record<StickerId, string> = {
  star: "Star",
  heart: "Heart",
  smiley: "Smiley",
  sparkle: "Sparkle",
};
