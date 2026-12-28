"use client";

import { useState } from "react";
import type { FocusEvent, PointerEvent } from "react";

type ContributionCell = {
  date: string;
  level: number;
  label: string;
};

type ContributionGridProps = {
  cells: ContributionCell[];
  total: string;
  levelClass: string[];
};

type TooltipState = {
  label: string;
  x: number;
  y: number;
  placement: "above" | "below";
};

export function ContributionGrid({ cells, total, levelClass }: ContributionGridProps) {
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);

  function showTooltip(event: PointerEvent<HTMLButtonElement> | FocusEvent<HTMLButtonElement>, label: string) {
    const rect = event.currentTarget.getBoundingClientRect();
    const placement = rect.top > 64 ? "above" : "below";
    const x = Math.min(Math.max(rect.left + rect.width / 2, 90), window.innerWidth - 90);

    setTooltip({
      label,
      x,
      y: placement === "above" ? rect.top - 10 : rect.bottom + 10,
      placement,
    });
  }

  return (
    <>
      <div className="github-activity__grid" role="group" aria-label={`GitHub contributions: ${total} in the last year`}>
        {cells.map((cell) => (
          <button
            key={cell.date}
            type="button"
            title={cell.label}
            aria-label={cell.label}
            className={`github-activity__cell ${levelClass[cell.level] ?? levelClass[0]}`}
            onPointerEnter={(event) => showTooltip(event, cell.label)}
            onPointerLeave={() => setTooltip(null)}
            onFocus={(event) => showTooltip(event, cell.label)}
            onBlur={() => setTooltip(null)}
          />
        ))}
      </div>

      {tooltip ? (
        <div
          className={`github-activity__tooltip github-activity__tooltip--${tooltip.placement}`}
          role="tooltip"
          style={{ left: tooltip.x, top: tooltip.y }}
        >
          {tooltip.label}
        </div>
      ) : null}
    </>
  );
}
