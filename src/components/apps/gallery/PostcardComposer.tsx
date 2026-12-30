"use client";

import { useEffect, useState } from "react";
import type {
  Drawing,
  Element as PostcardElement,
} from "@/lib/schemas/postcard";
import {
  DRAWING_HEIGHT,
  DRAWING_WIDTH,
  postcardSubmissionSchema,
} from "@/lib/schemas/postcard";
import { Canvas } from "./Canvas";
import { PostcardArt } from "./PostcardArt";
import { Turnstile } from "./Turnstile";

const DRAFT_KEY = "gallery-postcard-draft";

type Step = "draw" | "write" | "preview" | "sending" | "sent" | "error";

interface Draft {
  elements: PostcardElement[];
  name: string;
  message: string;
  link: string;
}

function emptyDraft(): Draft {
  return { elements: [], name: "", message: "", link: "" };
}

function loadDraft(): Draft {
  if (typeof window === "undefined") {
    return emptyDraft();
  }
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    if (!raw) {
      return emptyDraft();
    }
    const parsed = JSON.parse(raw) as Partial<Draft>;
    return {
      elements: Array.isArray(parsed.elements) ? parsed.elements : [],
      name: typeof parsed.name === "string" ? parsed.name : "",
      message: typeof parsed.message === "string" ? parsed.message : "",
      link: typeof parsed.link === "string" ? parsed.link : "",
    };
  } catch {
    return emptyDraft();
  }
}

export function PostcardComposer({ onDone }: { onDone: () => void }) {
  const [step, setStep] = useState<Step>("draw");
  const [draft, setDraft] = useState<Draft>(loadDraft);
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
      window.localStorage.removeItem(DRAFT_KEY);
      return;
    }
    window.localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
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
      window.localStorage.removeItem(DRAFT_KEY);
      setStep("sent");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "The postcard couldn't be sent.",
      );
      setStep("error");
    }
  }

  function downloadPng() {
    const svg = document.getElementById("postcard-preview-svg");
    if (!svg) {
      return;
    }
    const svgData = new XMLSerializer().serializeToString(svg);
    const svgBlob = new Blob([svgData], {
      type: "image/svg+xml;charset=utf-8",
    });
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
      link.download = "postcard.png";
      link.href = canvas.toDataURL("image/png");
      link.click();
    };
    image.src = url;
  }

  if (step === "sent") {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
        <p className="text-lg font-medium text-[var(--os-fg)]">Sent!</p>
        <p className="text-sm text-[var(--os-fg-muted)]">
          Your postcard, name, message and link will be public once approved.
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
          <label className="flex flex-col gap-1 text-sm">
            Your name
            <input
              value={draft.name}
              maxLength={40}
              onChange={(e) =>
                setDraft((d) => ({ ...d, name: e.target.value }))
              }
              className="rounded-md border border-[var(--os-border)] bg-[var(--os-surface)] px-3 py-2 text-[var(--os-fg)]"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Message
            <textarea
              value={draft.message}
              maxLength={240}
              rows={4}
              onChange={(e) =>
                setDraft((d) => ({ ...d, message: e.target.value }))
              }
              className="resize-none rounded-md border border-[var(--os-border)] bg-[var(--os-surface)] px-3 py-2 text-[var(--os-fg)]"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Link (optional, https only)
            <input
              value={draft.link}
              onChange={(e) =>
                setDraft((d) => ({ ...d, link: e.target.value }))
              }
              placeholder="https://..."
              className="rounded-md border border-[var(--os-border)] bg-[var(--os-surface)] px-3 py-2 text-[var(--os-fg)]"
            />
          </label>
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
            Your drawing, name, message and link will be public once approved.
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
          <div className="rounded-md border border-[var(--os-border)] bg-[var(--os-surface)] p-3 text-sm text-[var(--os-fg)]">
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
              {step === "sending" ? "Sending…" : "Send"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
