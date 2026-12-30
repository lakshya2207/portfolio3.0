import {
  useCallback,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  DRAWING_HEIGHT,
  DRAWING_WIDTH,
  MAX_ELEMENTS,
  MAX_POINTS_PER_STROKE,
  STICKER_IDS,
  type Element as PostcardElement,
  type StickerId,
} from "@/lib/schemas/postcard";
import { simplifyPoints } from "./svg-path";
import { renderDrawingElements } from "./render-elements";
import { StickerGlyph, STICKER_LABELS } from "./stickers";

const COLORS = [
  "#18181b",
  "#ffffff",
  "#ef4444",
  "#f97316",
  "#eab308",
  "#22c55e",
  "#3b82f6",
  "#8b5cf6",
];
const BRUSH_SIZES = [
  { label: "S", value: 3 },
  { label: "M", value: 7 },
  { label: "L", value: 14 },
];

type Tool = "pen" | "eraser" | "text" | "sticker";

interface CanvasProps {
  elements: PostcardElement[];
  onChange: (elements: PostcardElement[]) => void;
}

export function Canvas({ elements, onChange }: CanvasProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [tool, setTool] = useState<Tool>("pen");
  const [color, setColor] = useState(COLORS[0]);
  const [customColor, setCustomColor] = useState("#18181b");
  const [brushSize, setBrushSize] = useState(BRUSH_SIZES[1].value);
  const [stickerId, setStickerId] = useState<StickerId>(STICKER_IDS[0]);
  const [activePoints, setActivePoints] = useState<
    [number, number, number][] | null
  >(null);
  const [textDraft, setTextDraft] = useState<{
    x: number;
    y: number;
    value: string;
  } | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const pastRef = useRef<PostcardElement[][]>([]);
  const futureRef = useRef<PostcardElement[][]>([]);
  const drawingRef = useRef(false);

  const atElementLimit = elements.length >= MAX_ELEMENTS;

  const toLocalPoint = useCallback((clientX: number, clientY: number) => {
    const svg = svgRef.current;
    const ctm = svg?.getScreenCTM();
    if (!svg || !ctm) {
      return { x: 0, y: 0 };
    }
    const point = svg.createSVGPoint();
    point.x = clientX;
    point.y = clientY;
    const local = point.matrixTransform(ctm.inverse());
    return { x: local.x, y: local.y };
  }, []);

  function commit(next: PostcardElement[]) {
    pastRef.current = [...pastRef.current, elements];
    futureRef.current = [];
    onChange(next);
  }

  function undo() {
    const previous = pastRef.current.at(-1);
    if (!previous) {
      return;
    }
    pastRef.current = pastRef.current.slice(0, -1);
    futureRef.current = [elements, ...futureRef.current];
    onChange(previous);
  }

  function redo() {
    const next = futureRef.current[0];
    if (!next) {
      return;
    }
    futureRef.current = futureRef.current.slice(1);
    pastRef.current = [...pastRef.current, elements];
    onChange(next);
  }

  function handlePointerDown(event: ReactPointerEvent<SVGSVGElement>) {
    if (atElementLimit) {
      return;
    }
    const { x, y } = toLocalPoint(event.clientX, event.clientY);

    if (tool === "sticker") {
      commit([...elements, { type: "sticker", id: stickerId, x, y, scale: 1 }]);
      return;
    }
    if (tool === "text") {
      setTextDraft({ x, y, value: "" });
      return;
    }
    // pen / eraser
    event.currentTarget.setPointerCapture(event.pointerId);
    drawingRef.current = true;
    setActivePoints([[x, y, event.pressure || 0.5]]);
  }

  function handlePointerMove(event: ReactPointerEvent<SVGSVGElement>) {
    if (!drawingRef.current) {
      return;
    }
    const { x, y } = toLocalPoint(event.clientX, event.clientY);
    setActivePoints((points) =>
      points ? [...points, [x, y, event.pressure || 0.5]] : points,
    );
  }

  function finishStroke() {
    drawingRef.current = false;
    setActivePoints((points) => {
      if (points && points.length > 0) {
        const simplified = simplifyPoints(points).slice(
          0,
          MAX_POINTS_PER_STROKE,
        );
        commit([
          ...elements,
          {
            type: "stroke",
            tool: tool === "eraser" ? "eraser" : "pen",
            color,
            size: brushSize,
            points: simplified,
          },
        ]);
      }
      return null;
    });
  }

  function commitTextDraft() {
    if (textDraft && textDraft.value.trim().length > 0) {
      commit([
        ...elements,
        {
          type: "text",
          x: textDraft.x,
          y: textDraft.y,
          value: textDraft.value.trim().slice(0, 240),
          color,
          size: 28,
        },
      ]);
    }
    setTextDraft(null);
  }

  function handleClear() {
    commit([]);
    setConfirmClear(false);
  }

  return (
    <div className="relative flex h-full flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2 border-b border-[var(--os-border)] pb-2">
        <div className="flex gap-1" role="group" aria-label="Tool">
          {(["pen", "eraser", "text", "sticker"] as const).map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={tool === t}
              onClick={() => setTool(t)}
              className={`rounded-md border px-2 py-1 text-xs capitalize ${
                tool === t
                  ? "border-[var(--os-accent)] bg-[var(--os-accent)] text-[var(--os-accent-fg)]"
                  : "border-[var(--os-border)] bg-[var(--os-surface)] text-[var(--os-fg)]"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {tool !== "sticker" && (
          <div
            className="flex items-center gap-1"
            role="group"
            aria-label="Colour"
          >
            {COLORS.map((c) => (
              <button
                key={c}
                type="button"
                aria-label={`Colour ${c}`}
                aria-pressed={color === c}
                onClick={() => setColor(c)}
                className={`h-5 w-5 rounded-full border ${color === c ? "ring-2 ring-[var(--os-accent)]" : "border-[var(--os-border)]"}`}
                style={{ backgroundColor: c }}
              />
            ))}
            <input
              type="color"
              aria-label="Custom colour"
              value={customColor}
              onChange={(e) => {
                setCustomColor(e.target.value);
                setColor(e.target.value);
              }}
              className="h-5 w-6 cursor-pointer rounded border border-[var(--os-border)] bg-transparent p-0"
            />
          </div>
        )}

        {(tool === "pen" || tool === "eraser") && (
          <div
            className="flex items-center gap-1"
            role="group"
            aria-label="Brush size"
          >
            {BRUSH_SIZES.map((s) => (
              <button
                key={s.label}
                type="button"
                aria-pressed={brushSize === s.value}
                onClick={() => setBrushSize(s.value)}
                className={`h-6 w-6 rounded-md border text-xs ${
                  brushSize === s.value
                    ? "border-[var(--os-accent)] bg-[var(--os-accent)] text-[var(--os-accent-fg)]"
                    : "border-[var(--os-border)] bg-[var(--os-surface)] text-[var(--os-fg)]"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        )}

        {tool === "sticker" && (
          <div
            className="flex items-center gap-1"
            role="group"
            aria-label="Sticker"
          >
            {STICKER_IDS.map((id) => (
              <button
                key={id}
                type="button"
                aria-label={STICKER_LABELS[id]}
                aria-pressed={stickerId === id}
                onClick={() => setStickerId(id)}
                className={`flex h-7 w-7 items-center justify-center rounded-md border text-[#f59e0b] ${
                  stickerId === id
                    ? "border-[var(--os-accent)] bg-[var(--os-surface-2)]"
                    : "border-[var(--os-border)] bg-[var(--os-surface)]"
                }`}
              >
                <svg
                  viewBox="-12 -12 24 24"
                  width={18}
                  height={18}
                  fill="currentColor"
                >
                  <StickerGlyph id={id} />
                </svg>
              </button>
            ))}
          </div>
        )}

        <div className="ml-auto flex items-center gap-1">
          <button
            type="button"
            onClick={undo}
            aria-label="Undo"
            className="rounded-md border border-[var(--os-border)] bg-[var(--os-surface)] px-2 py-1 text-xs text-[var(--os-fg)]"
          >
            ↶ Undo
          </button>
          <button
            type="button"
            onClick={redo}
            aria-label="Redo"
            className="rounded-md border border-[var(--os-border)] bg-[var(--os-surface)] px-2 py-1 text-xs text-[var(--os-fg)]"
          >
            ↷ Redo
          </button>
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            aria-label="Clear drawing"
            className="rounded-md border border-[var(--os-border)] bg-[var(--os-surface)] px-2 py-1 text-xs text-[var(--os-fg)]"
          >
            Clear
          </button>
        </div>
      </div>

      {atElementLimit && (
        <p className="text-xs text-[var(--os-fg-muted)]">
          This postcard is as full as it can get — try undo or clear to make
          room.
        </p>
      )}

      <div className="relative flex-1 overflow-hidden rounded-md border border-[var(--os-border)] bg-white">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${DRAWING_WIDTH} ${DRAWING_HEIGHT}`}
          className="h-full w-full touch-none select-none"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishStroke}
          onPointerCancel={finishStroke}
          onPointerLeave={() => drawingRef.current && finishStroke()}
          role="img"
          aria-label="Postcard drawing canvas"
        >
          {renderDrawingElements(elements)}
          {activePoints && activePoints.length > 0 && (
            <path
              d={simplifyPoints(activePoints)
                .map(([x, y], i) => `${i === 0 ? "M" : "L"} ${x} ${y}`)
                .join(" ")}
              stroke={tool === "eraser" ? "#9ca3af" : color}
              strokeWidth={brushSize}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              opacity={tool === "eraser" ? 0.5 : 1}
            />
          )}
          {textDraft && (
            <foreignObject
              x={textDraft.x}
              y={textDraft.y - 16}
              width={300}
              height={40}
            >
              <input
                autoFocus
                value={textDraft.value}
                maxLength={240}
                onChange={(e) =>
                  setTextDraft({ ...textDraft, value: e.target.value })
                }
                onBlur={commitTextDraft}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    commitTextDraft();
                  }
                  if (e.key === "Escape") {
                    setTextDraft(null);
                  }
                }}
                aria-label="Postcard text"
                className="w-full rounded border border-[var(--os-accent)] bg-white px-1 text-base text-black outline-none"
                style={{ color }}
              />
            </foreignObject>
          )}
        </svg>
      </div>

      {confirmClear && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/40">
          <div className="flex flex-col gap-3 rounded-md border border-[var(--os-border)] bg-[var(--os-surface)] p-4 text-sm text-[var(--os-fg)]">
            <p>Clear the whole drawing?</p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="rounded-md border border-[var(--os-border)] px-3 py-1"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleClear}
                className="rounded-md bg-red-600 px-3 py-1 text-white"
              >
                Clear
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
