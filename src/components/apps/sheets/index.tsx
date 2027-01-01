"use client";

import "@fortune-sheet/react/dist/index.css";
import { Workbook } from "@fortune-sheet/react";
import type { Sheet } from "@fortune-sheet/core";
import { skills } from "@/content/skills";

function buildSheetData(): Sheet[] {
  const celldata: Sheet["celldata"] = [
    { r: 0, c: 0, v: { v: "Category", bl: 1, bg: "#3b4de0", fc: "#ffffff" } },
    { r: 0, c: 1, v: { v: "Skill", bl: 1, bg: "#3b4de0", fc: "#ffffff" } },
  ];

  let row = 1;
  for (const group of skills) {
    for (const item of group.items) {
      celldata.push({ r: row, c: 0, v: { v: group.category } });
      celldata.push({ r: row, c: 1, v: { v: item } });
      row += 1;
    }
  }

  return [
    {
      name: "Skills",
      celldata,
      row: row + 10,
      column: 6,
      defaultColWidth: 160,
    },
  ];
}

const DATA = buildSheetData();

export default function SheetsApp() {
  return (
    <div className="flex h-full flex-col gap-1 p-2">
      <p className="px-1 text-xs text-[var(--os-fg-muted)]">
        My skills, as a spreadsheet — feel free to sort, filter or edit it.
        Changes here are local to your session only; nothing is saved.
      </p>
      <div className="min-h-0 flex-1 overflow-hidden rounded-md border border-[var(--os-border)]">
        <Workbook data={DATA} showSheetTabs={false} />
      </div>
    </div>
  );
}
