import { DRAWING_HEIGHT, DRAWING_WIDTH } from "@/lib/schemas/postcard";

/** Rasterizes a `PostcardArt` SVG (by element id) and triggers a PNG download. */
export function downloadSvgAsPng(svgElementId: string, filename: string): void {
  const svg = document.getElementById(svgElementId);
  if (!svg) {
    return;
  }
  const svgData = new XMLSerializer().serializeToString(svg);
  const svgBlob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(svgBlob);
  const image = new Image();
  image.onload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = DRAWING_WIDTH;
    canvas.height = DRAWING_HEIGHT;
    const ctx = canvas.getContext("2d");
    ctx?.drawImage(image, 0, 0);
    URL.revokeObjectURL(url);
    const link = document.createElement("a");
    link.download = filename;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };
  image.src = url;
}
