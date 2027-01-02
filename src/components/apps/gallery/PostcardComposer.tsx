"use client";

import { useEffect, useState } from "react";
import type { Drawing } from "@/lib/schemas/postcard";
import {
  DRAWING_HEIGHT,
  DRAWING_WIDTH,
  POSTCARD_ACCENT_IDS,
  POSTCARD_ACCENTS,
  POSTCARD_FONT_IDS,
  POSTCARD_FONTS,
  postcardSubmissionSchema,
} from "@/lib/schemas/postcard";
import { Canvas } from "./Canvas";
import { PostcardArt } from "./PostcardArt";
import { Turnstile } from "./Turnstile";
import {
  POSTCARD_DRAFT_KEY,
  loadPostcardDraft,
  type PostcardDraft,
} from "./draft";
import { downloadSvgAsPng } from "./export-png";

type Step = "draw" | "write" | "preview" | "sending" | "sent" | "error";

export function PostcardComposer({ onDone }: { onDone: () => void }) {
  const [step, setStep] = useState<Step>("draw");
  const [draft, setDraft] = useState<PostcardDraft>(loadPostcardDraft);
  const [error, setError] = useState<string | null>(null);
  const [honeypot, setHoneypot] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }
    if (
      draft.elements.length === 0 &&
      !draft.name &&
      !draft.message &&
      !draft.link
    ) {
      window.localStorage.removeItem(POSTCARD_DRAFT_KEY);
      return;
    }
    window.localStorage.setItem(POSTCARD_DRAFT_KEY, JSON.stringify(draft));
  }, [draft]);

  const drawing: Drawing = {
    v: 1,
    width: DRAWING_WIDTH,
    height: DRAWING_HEIGHT,
    elements: draft.elements,
  };

  function buildSubmission() {
    return postcardSubmissionSchema.safeParse({
      name: draft.name,
      message: draft.message,
      link: draft.link,
      accentColor: draft.accentColor,
      font: draft.font,
      drawing,
      honeypot,
      turnstileToken,
    });
  }

  async function send() {
    const parsed = buildSubmission();
    if (!parsed.success) {
      setError(
        parsed.error.issues[0]?.message ??
          "Something about this postcard isn't valid.",
      );
      return;
    }
    setStep("sending");
    setError(null);
    try {
      const response = await fetch("/api/postcards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(body?.error ?? "The postcard couldn't be sent.");
      }
      window.localStorage.removeItem(POSTCARD_DRAFT_KEY);
      setStep("sent");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "The postcard couldn't be sent.",
      );
      setStep("error");
    }
  }

  function downloadPng() {
    downloadSvgAsPng("postcard-preview-svg", "postcard.png");
  }

  if (step === "sent") {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
        <p className="text-lg font-medium text-[var(--os-fg)]">Sent!</p>
        <p className="text-sm text-[var(--os-fg-muted)]">
          Your postcard, name, message and link are public right away.
        </p>
        <button
          type="button"
          onClick={onDone}
          className="rounded-md bg-[var(--os-accent)] px-4 py-2 text-sm text-[var(--os-accent-fg)]"
        >
          Back to the gallery
        </button>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col gap-3 p-4">
      <div className="flex items-center justify-between text-xs text-[var(--os-fg-muted)]">
        <button type="button" onClick={onDone} className="underline">
          ← Back to gallery
        </button>
        <span>
          Step:{" "}
          {step === "draw"
            ? "1. Draw"
            : step === "write"
              ? "2. Write"
              : "3. Preview"}
        </span>
      </div>

      {step === "draw" && (
        <>
          <div className="min-h-0 flex-1">
            <Canvas
              elements={draft.elements}
              onChange={(elements) => setDraft((d) => ({ ...d, elements }))}
            />
          </div>
          <button
            type="button"
            disabled={draft.elements.length === 0}
            onClick={() => setStep("write")}
            className="self-end rounded-md bg-[var(--os-accent)] px-4 py-2 text-sm text-[var(--os-accent-fg)] disabled:opacity-40"
          >
            Flip and write →
          </button>
        </>
      )}

      {step === "write" && (
        <div className="flex flex-1 flex-col gap-3">
          <div
            className="relative flex min-h-0 flex-1 overflow-hidden rounded-md border border-[var(--os-border)] shadow-sm"
            style={{
              backgroundColor: POSTCARD_ACCENTS[draft.accentColor].bg,
              color: POSTCARD_ACCENTS[draft.accentColor].fg,
            }}
          >
            <div
              className="flex min-w-0 flex-1 flex-col gap-3 p-4"
              style={{ fontFamily: `var(${POSTCARD_FONTS[draft.font].cssVar})` }}
            >
              <label className="flex min-h-0 flex-1 flex-col">
                <span className="sr-only">Message</span>
                <textarea
                  value={draft.message}
                  maxLength={240}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, message: e.target.value }))
                  }
                  placeholder="Say hi, leave a thought, or tell me what you liked…"
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(to bottom, transparent, transparent 2.4rem, color-mix(in srgb, currentColor 30%, transparent) 2.4rem, color-mix(in srgb, currentColor 30%, transparent) calc(2.4rem + 1px))",
                  }}
                  className="h-full w-full resize-none bg-transparent text-xl leading-[2.4rem] outline-none placeholder:opacity-60"
                />
              </label>
              <div
                className="flex gap-4 border-t pt-2"
                style={{
                  borderColor:
                    "color-mix(in srgb, currentColor 30%, transparent)",
                }}
              >
                <label className="flex min-w-0 flex-1 flex-col gap-0.5 text-xs">
                  <span className="opacity-70">your name</span>
                  <input
                    value={draft.name}
                    maxLength={40}
                    onChange={(e) =>
                      setDraft((d) => ({ ...d, name: e.target.value }))
                    }
                    style={{
                      borderColor:
                        "color-mix(in srgb, currentColor 40%, transparent)",
                    }}
                    className="border-b bg-transparent pb-0.5 text-lg outline-none"
                  />
                </label>
                <label className="flex min-w-0 flex-1 flex-col gap-0.5 text-xs">
                  <span className="opacity-70">link (optional)</span>
                  <input
                    value={draft.link}
                    onChange={(e) =>
                      setDraft((d) => ({ ...d, link: e.target.value }))
                    }
                    placeholder="https://..."
                    style={{
                      borderColor:
                        "color-mix(in srgb, currentColor 40%, transparent)",
                    }}
                    className="border-b bg-transparent pb-0.5 text-lg outline-none placeholder:opacity-50"
                  />
                </label>
              </div>
            </div>

            <div
              className="w-px shrink-0"
              style={{
                backgroundColor:
                  "color-mix(in srgb, currentColor 30%, transparent)",
              }}
            />

            <div className="flex w-16 shrink-0 flex-col items-center justify-center p-3">
              <div
                aria-hidden="true"
                className="flex h-16 w-14 rotate-3 items-center justify-center rounded-sm border-2 border-dashed text-2xl"
                style={{
                  borderColor:
                    "color-mix(in srgb, currentColor 50%, transparent)",
                }}
              >
                ✉️
              </div>
            </div>
          </div>
          <fieldset className="flex flex-col gap-1.5 text-sm text-[var(--os-fg)]">
            <legend>Handwriting style</legend>
            <div className="flex flex-wrap gap-2">
              {POSTCARD_FONT_IDS.map((id) => {
                const font = POSTCARD_FONTS[id];
                const selected = draft.font === id;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={selected}
                    title={font.label}
                    onClick={() => setDraft((d) => ({ ...d, font: id }))}
                    style={{ fontFamily: `var(${font.cssVar})` }}
                    className={`rounded-md border px-3 py-1 text-lg ${
                      selected
                        ? "border-[var(--os-accent)] bg-[var(--os-accent)]/10"
                        : "border-[var(--os-border)]"
                    }`}
                  >
                    Aa
                  </button>
                );
              })}
            </div>
          </fieldset>
          <fieldset className="flex flex-col gap-1.5 text-sm text-[var(--os-fg)]">
            <legend>Card color</legend>
            <div className="flex flex-wrap gap-2">
              {POSTCARD_ACCENT_IDS.map((id) => {
                const accent = POSTCARD_ACCENTS[id];
                const selected = draft.accentColor === id;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={selected}
                    aria-label={accent.label}
                    title={accent.label}
                    onClick={() =>
                      setDraft((d) => ({ ...d, accentColor: id }))
                    }
                    style={{ backgroundColor: accent.bg }}
                    className={`h-8 w-8 rounded-full ring-2 ring-offset-2 ring-offset-[var(--os-surface)] ${
                      selected
                        ? "ring-[var(--os-accent)]"
                        : "ring-transparent"
                    }`}
                  />
                );
              })}
            </div>
          </fieldset>
          {/* Honeypot: hidden from real visitors with CSS, not `display:none`/`hidden`,
              since some bots skip hidden fields but not off-screen ones. */}
          <input
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="absolute -left-[9999px] h-0 w-0 opacity-0"
          />
          <p className="text-xs text-[var(--os-fg-muted)]">
            Your drawing, name, message and link will be public right away —
            no review queue.
          </p>
          <div className="mt-auto flex justify-between">
            <button
              type="button"
              onClick={() => setStep("draw")}
              className="rounded-md border border-[var(--os-border)] px-4 py-2 text-sm text-[var(--os-fg)]"
            >
              ← Back
            </button>
            <button
              type="button"
              disabled={
                draft.name.trim().length === 0 ||
                draft.message.trim().length === 0
              }
              onClick={() => setStep("preview")}
              className="rounded-md bg-[var(--os-accent)] px-4 py-2 text-sm text-[var(--os-accent-fg)] disabled:opacity-40"
            >
              Preview →
            </button>
          </div>
        </div>
      )}

      {(step === "preview" || step === "sending" || step === "error") && (
        <div className="flex flex-1 flex-col gap-3">
          <PostcardArt
            drawing={drawing}
            id="postcard-preview-svg"
            className="max-h-48 w-full rounded-md border border-[var(--os-border)]"
          />
          <div
            style={{
              backgroundColor: POSTCARD_ACCENTS[draft.accentColor].bg,
              color: POSTCARD_ACCENTS[draft.accentColor].fg,
              fontFamily: `var(${POSTCARD_FONTS[draft.font].cssVar})`,
            }}
            className="rounded-md border border-[var(--os-border)] p-3 text-base"
          >
            <p className="font-medium">{draft.name}</p>
            <p>{draft.message}</p>
            {draft.link && (
              <a
                href={draft.link}
                target="_blank"
                rel="noopener noreferrer"
                className="underline"
              >
                {draft.link}
              </a>
            )}
          </div>
          <Turnstile onToken={setTurnstileToken} />
          {error && (
            <div className="flex flex-col gap-2 rounded-md border border-red-400 bg-red-50 p-3 text-sm text-red-700">
              <p>{error}</p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={send}
                  className="rounded-md border border-red-400 px-3 py-1"
                >
                  Retry
                </button>
                <button
                  type="button"
                  onClick={downloadPng}
                  className="rounded-md border border-red-400 px-3 py-1"
                >
                  Download PNG
                </button>
              </div>
            </div>
          )}
          <div className="mt-auto flex justify-between">
            <button
              type="button"
              onClick={() => setStep("write")}
              disabled={step === "sending"}
              className="rounded-md border border-[var(--os-border)] px-4 py-2 text-sm text-[var(--os-fg)] disabled:opacity-40"
            >
              ← Back
            </button>
            <button
              type="button"
              onClick={send}
              disabled={step === "sending" || turnstileToken.length === 0}
              className="rounded-md bg-[var(--os-accent)] px-4 py-2 text-sm text-[var(--os-accent-fg)] disabled:opacity-40"
            >
              {step === "sending" ? "Posting…" : "Post"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
