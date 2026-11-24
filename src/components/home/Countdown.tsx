"use client";

import { useSyncExternalStore, type ReactNode } from "react";

// A shared 1-second clock. The server snapshot is null, so the static HTML
// shows placeholders and the real time appears after hydration (no mismatch).
const subscribe = (tick: () => void) => {
  const id = setInterval(tick, 1000);
  return () => clearInterval(id);
};
const nowSeconds = () => Math.floor(Date.now() / 1000);
const useNow = () => useSyncExternalStore(subscribe, nowSeconds, () => null);

const toSeconds = (iso: string) => Math.floor(new Date(iso).getTime() / 1000);

/** Hides its children once `endsAt` has passed, e.g. the whole flash-sale section. */
export function UntilEnd({ endsAt, children }: { endsAt: string; children: ReactNode }) {
  const now = useNow();
  return now !== null && now >= toSeconds(endsAt) ? null : children;
}

/** "32 HRS 46 MIN 23 SEC" boxes. A DAYS box is added while more than a day remains. */
export function Countdown({ endsAt }: { endsAt: string }) {
  const now = useNow();
  const left = now === null ? null : Math.max(0, toSeconds(endsAt) - now);
  const parts: [number | null, string][] = [
    [left === null ? null : Math.floor(left / 86400), "Days"],
    [left === null ? null : Math.floor(left / 3600) % 24, "Hrs"],
    [left === null ? null : Math.floor(left / 60) % 60, "Min"],
    [left === null ? null : left % 60, "Sec"],
  ];
  const shown = left !== null && left < 86400 ? parts.slice(1) : parts;

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 lg:gap-x-5">
      <p className="type-eyebrow whitespace-nowrap">Ends in</p>
      {/* role="timer" is not announced every second by default, which is what we want. */}
      <p role="timer" className="flex gap-1">
        {shown.map(([value, unit]) => (
          <span key={unit} className="flex items-baseline gap-1.5 bg-foreground px-2.5 py-1.5 text-inverse">
            <span className="type-countdown tabular-nums">{value === null ? "--" : String(value).padStart(2, "0")}</span>
            <span className="type-unit text-inverse-subtle">{unit}</span>
          </span>
        ))}
      </p>
    </div>
  );
}
