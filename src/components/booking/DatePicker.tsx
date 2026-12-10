"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { closedRangeFor, type ClosedRange } from "@/lib/closed-dates";

type DatePickerProps = {
  label: string;
  /** YYYY-MM-DD */
  value: string;
  /** YYYY-MM-DD. Days before this cannot be picked. */
  min?: string;
  closedRanges: ClosedRange[];
  ariaLabel: string;
  variant?: "card" | "field";
  onChange: (value: string) => void;
};

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function isoOf(year: number, month: number, day: number) {
  return `${year}-${pad(month + 1)}-${pad(day)}`;
}

function partsOf(value: string) {
  const [year, month] = value.split("-").map(Number);
  if (!year || !month) {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  }
  return { year, month: month - 1 };
}

function formatDay(value: string) {
  const date = new Date(`${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function DatePicker({
  label,
  value,
  min,
  closedRanges,
  ariaLabel,
  variant = "card",
  onChange,
}: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState(() => partsOf(value));
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function handlePointer(event: PointerEvent) {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) setOpen(false);
    }
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("pointerdown", handlePointer);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("pointerdown", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  const cells = useMemo(() => {
    const firstWeekday = (new Date(view.year, view.month, 1).getDay() + 6) % 7;
    const dayCount = new Date(view.year, view.month + 1, 0).getDate();
    const list: { key: string; date?: string; day?: number; disabled?: boolean }[] = [];

    for (let lead = 0; lead < firstWeekday; lead += 1) list.push({ key: `blank-${lead}` });

    for (let day = 1; day <= dayCount; day += 1) {
      const date = isoOf(view.year, view.month, day);
      list.push({
        key: date,
        date,
        day,
        disabled: (min ? date < min : false) || closedRangeFor(date, closedRanges) !== null,
      });
    }

    return list;
  }, [view, min, closedRanges]);

  const minParts = min ? partsOf(min) : null;
  const canGoBack = !minParts || view.year > minParts.year || (view.year === minParts.year && view.month > minParts.month);

  function shift(delta: number) {
    setView((current) => {
      const next = new Date(current.year, current.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  }

  function toggle() {
    if (!open) setView(partsOf(value));
    setOpen(!open);
  }

  const triggerClass =
    variant === "card" ? "booking-date-card date-picker-trigger" : "booking-date-field date-picker-trigger";
  const valueClass = variant === "field" ? "booking-date-input date-picker-value" : "date-picker-value";

  return (
    <div className="date-picker" ref={wrapRef}>
      <button
        type="button"
        className={triggerClass}
        aria-label={`${ariaLabel}: ${formatDay(value)}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={toggle}
      >
        <span>{label}</span>
        <strong className={valueClass}>{formatDay(value)}</strong>
      </button>

      {open ? (
        <div className="date-picker-popup" role="dialog" aria-label={`Choose ${label.toLowerCase()}`}>
          <div className="date-picker-head">
            <button type="button" aria-label="Previous month" onClick={() => shift(-1)} disabled={!canGoBack}>
              ‹
            </button>
            <strong>
              {MONTHS[view.month]} {view.year}
            </strong>
            <button type="button" aria-label="Next month" onClick={() => shift(1)}>
              ›
            </button>
          </div>

          <div className="date-picker-weekdays" aria-hidden="true">
            {WEEKDAYS.map((name) => (
              <span key={name}>{name}</span>
            ))}
          </div>

          <div className="date-picker-grid">
            {cells.map((cell) => {
              if (!cell.date) return <span key={cell.key} className="date-picker-blank" />;
              const date = cell.date;
              return (
                <button
                  key={cell.key}
                  type="button"
                  className={date === value ? "date-picker-day is-selected" : "date-picker-day"}
                  disabled={cell.disabled}
                  aria-label={formatDay(date)}
                  aria-pressed={date === value}
                  onClick={() => {
                    onChange(date);
                    setOpen(false);
                  }}
                >
                  {cell.day}
                </button>
              );
            })}
          </div>

          <p className="date-picker-note">Greyed days are fully booked or already gone.</p>
        </div>
      ) : null}
    </div>
  );
}
