"use client";

import { useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { useWindowStore } from "@/lib/os/window-store";
import { useSettingsStore } from "@/lib/os/settings-store";
import { useNotificationStore } from "@/lib/os/notification-store";
import { completeTerminalInput, runTerminalCommand } from "./commands";

interface LogLine {
  kind: "input" | "output";
  text: string;
}

const WELCOME: LogLine[] = [
  { kind: "output", text: "LakshyaOS terminal. Type `help` for a list of commands." },
];

export default function TerminalApp() {
  const open = useWindowStore((s) => s.open);
  const setTheme = useSettingsStore((s) => s.setTheme);
  const pushNotification = useNotificationStore((s) => s.push);
  const [lines, setLines] = useState<LogLine[]>(WELCOME);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number | null>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  function scrollToBottom() {
    requestAnimationFrame(() => {
      logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
    });
  }

  function runLine(raw: string) {
    const result = runTerminalCommand(raw);
    setLines((prev) => [
      ...prev,
      { kind: "input", text: raw },
      ...result.lines.map((text): LogLine => ({ kind: "output", text })),
    ]);
    switch (result.action?.type) {
      case "open":
        open(result.action.appId);
        break;
      case "set-theme":
        setTheme(result.action.theme);
        break;
      case "clear":
        setLines([]);
        break;
      case "easter-egg":
        pushNotification({
          title: "You found a secret command",
          body: "sudo doesn't work here, but you earned a cookie. 🍪",
        });
        break;
    }
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const raw = input;
    if (raw.trim().length > 0) {
      setHistory((h) => [...h, raw]);
    }
    setHistoryIndex(null);
    setInput("");
    runLine(raw);
    scrollToBottom();
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Tab") {
      e.preventDefault();
      const completed = completeTerminalInput(input);
      if (completed) {
        setInput(completed);
      }
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (history.length === 0) {
        return;
      }
      const nextIndex =
        historyIndex === null ? history.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(nextIndex);
      setInput(history[nextIndex]);
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIndex === null) {
        return;
      }
      const nextIndex = historyIndex + 1;
      if (nextIndex >= history.length) {
        setHistoryIndex(null);
        setInput("");
      } else {
        setHistoryIndex(nextIndex);
        setInput(history[nextIndex]);
      }
    }
  }

  return (
    <div
      className="flex h-full flex-col gap-2 bg-black p-3 font-mono text-xs text-green-400"
      onClick={() => inputRef.current?.focus()}
    >
      <div ref={logRef} className="min-h-0 flex-1 overflow-y-auto">
        {lines.map((line, i) => (
          <p
            key={i}
            className={line.kind === "input" ? "text-white" : "whitespace-pre-wrap"}
          >
            {line.kind === "input" ? `> ${line.text}` : line.text}
          </p>
        ))}
      </div>
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-1 border-t border-green-900 pt-2"
      >
        <span aria-hidden="true">{">"}</span>
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          aria-label="Terminal command"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          className="flex-1 bg-transparent text-white outline-none"
        />
      </form>
    </div>
  );
}
