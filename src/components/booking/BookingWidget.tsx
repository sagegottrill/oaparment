"use client";

import Link from "next/link";
import { type MouseEvent, useEffect, useMemo, useState } from "react";
import {
  addCalendarDays,
  cautionFeeForStay,
  checkoutFromLastNight,
  formatNaira,
  nightsThroughLastNight,
  type SuiteProduct,
} from "@/lib/suites";
import {
  closedNightsForStay,
  closedRangeFor,
  closedStayMessage,
  formatClosedNight,
  type ClosedRange,
} from "@/lib/closed-dates";

function toInputDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function BookingWidget({ suite }: { suite: SuiteProduct }) {
  const today = useMemo(() => toInputDate(new Date()), []);
  const [checkIn, setCheckIn] = useState(today);
  const [lastNight, setLastNight] = useState(addCalendarDays(today, 1));
  const [rooms, setRooms] = useState(1);
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [error, setError] = useState("");
  const [maxRooms, setMaxRooms] = useState(1);
  const [suiteBookable, setSuiteBookable] = useState(true);
  const [closedRanges, setClosedRanges] = useState<ClosedRange[]>([]);

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/suites/availability")
      .then((response) => response.json())
      .then(
        (payload: {
          availability?: { "unit-a": boolean; "unit-b": boolean };
          both?: boolean;
          closedRanges?: ClosedRange[];
        }) => {
          if (cancelled || !payload.availability) return;
          setClosedRanges(payload.closedRanges ?? []);
          const thisActive =
            suite.id === "unit-a" || suite.id === "unit-b"
              ? payload.availability[suite.id]
              : false;
          setSuiteBookable(thisActive);
          setMaxRooms(payload.both ? Math.min(2, suite.maxRooms) : 1);
          if (!payload.both) setRooms(1);
        }
      )
      .catch(() => {
        if (!cancelled) {
          setSuiteBookable(true);
          setMaxRooms(suite.maxRooms);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [suite.id, suite.maxRooms]);

  const nights = nightsThroughLastNight(checkIn, lastNight);
  const checkOut = checkoutFromLastNight(lastNight);
  const closedMessage = closedStayMessage(
    closedNightsForStay(checkIn, lastNight, closedRanges)
  );
  const maxGuestsAllowed = suite.maxGuests * rooms;
  const guestCount = adults + children;
  const stayTotal = suite.pricePerNight * Math.max(nights, 1) * rooms;
  const cautionTotal = cautionFeeForStay(suite.cautionFee);
  const grandTotal = stayTotal + cautionTotal;
  const canContinue =
    suiteBookable &&
    nights >= 1 &&
    guestCount >= 1 &&
    guestCount <= maxGuestsAllowed &&
    !closedMessage;

  function bump(
    setter: (value: number) => void,
    value: number,
    min: number,
    max: number,
    delta: number
  ) {
    setter(Math.min(max, Math.max(min, value + delta)));
    setError("");
  }

  function handleContinue(event: MouseEvent<HTMLAnchorElement>) {
    if (!canContinue) {
      event.preventDefault();
      if (!suiteBookable) setError("This suite is currently unavailable.");
      else if (closedMessage) setError(closedMessage);
      else if (nights < 1) setError("Choose a last night on or after check-in.");
      else if (guestCount > maxGuestsAllowed) {
        setError(`With ${rooms} suite(s), you can host up to ${maxGuestsAllowed} guests.`);
      } else setError("Please complete your stay details.");
    }
  }

  const checkoutHref = `/checkout?suite=${suite.id}&checkIn=${checkIn}&checkOut=${checkOut}&nights=${Math.max(nights, 1)}&rooms=${rooms}&adults=${adults}&children=${children}`;

  if (!suiteBookable) {
    return (
      <aside className="booking-widget card">
        <p className="form-error" style={{ margin: 0 }}>
          This suite is hidden and cannot be booked right now.
        </p>
        <Link href="/book" className="btn btn-outline" style={{ marginTop: "1rem" }}>
          See available suites
        </Link>
      </aside>
    );
  }

  return (
    <aside className="booking-widget card">
      <div className="booking-widget-head">
        <p className="booking-widget-kicker">Reserve this suite</p>
        <div className="booking-price-line">
          <strong>{formatNaira(suite.pricePerNight)}</strong>
          <span className="booking-per">/ night · per suite</span>
        </div>
      </div>

      <div className="booking-dates-stack">
        <label className="booking-date-field">
          <span>Check in</span>
          <input
            type="date"
            className="booking-date-input"
            value={checkIn}
            min={today}
            onChange={(event) => {
              const nextIn = event.target.value || today;
              if (closedRangeFor(nextIn, closedRanges)) {
                setError(`We are closed on ${formatClosedNight(nextIn)}. Please choose other dates.`);
                return;
              }
              setCheckIn(nextIn);
              setError("");
              if (nightsThroughLastNight(nextIn, lastNight) < 1) {
                setLastNight(nextIn);
              }
            }}
          />
        </label>
        <div className="booking-nights-pill" aria-live="polite">
          <strong>{Math.max(nights, 1)}</strong>
          <span>{Math.max(nights, 1) === 1 ? "night" : "nights"}</span>
        </div>
        <label className="booking-date-field">
          <span>Last night</span>
          <input
            type="date"
            className="booking-date-input"
            value={lastNight}
            min={checkIn}
            onChange={(event) => {
              const nextLast = event.target.value || checkIn;
              if (closedRangeFor(nextLast, closedRanges)) {
                setError(`We are closed on ${formatClosedNight(nextLast)}. Please choose other dates.`);
                return;
              }
              setLastNight(nextLast);
              setError("");
            }}
          />
        </label>
      </div>

      {closedMessage ? <p className="form-error">{closedMessage}</p> : null}

      <div className="booking-guests">
        <h4>Suites & guests</h4>
        <p className="booking-capacity">
          Book 1{maxRooms > 1 ? " or 2" : ""} suite{maxRooms > 1 ? "s" : ""} · up to {maxGuestsAllowed} guests for
          this selection
        </p>
        {[
          { label: "Suites", value: rooms, min: 1, max: maxRooms, set: setRooms },
          { label: "Adults", value: adults, min: 1, max: maxGuestsAllowed, set: setAdults },
          { label: "Children", value: children, min: 0, max: maxGuestsAllowed, set: setChildren },
        ].map((row) => (
          <div key={row.label} className="booking-stepper">
            <span>{row.label}</span>
            <div className="booking-stepper-controls">
              <button
                type="button"
                aria-label={`Decrease ${row.label}`}
                disabled={row.value <= row.min}
                onClick={() => bump(row.set, row.value, row.min, row.max, -1)}
              >
                –
              </button>
              <strong>{row.value}</strong>
              <button
                type="button"
                aria-label={`Increase ${row.label}`}
                disabled={row.value >= row.max}
                onClick={() => bump(row.set, row.value, row.min, row.max, 1)}
              >
                +
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="booking-rate-box">
        <div className="booking-rate-head">
          <div>
            <strong>Standard rate</strong>
            <ul>
              <li>Minimum 1-night stay</li>
              <li>Non-refundable stay total</li>
              <li>Without breakfast</li>
            </ul>
          </div>
          <div className="booking-rate-amount">
            <span>Stay total</span>
            <strong>{formatNaira(stayTotal)}</strong>
            <small>
              {Math.max(nights, 1)} {Math.max(nights, 1) === 1 ? "night" : "nights"} · {rooms}{" "}
              {rooms === 1 ? "suite" : "suites"}
            </small>
          </div>
        </div>
      </div>

      <div className="booking-caution">
        <div>
          <strong>Refundable caution fee</strong>
          <p>{formatNaira(suite.cautionFee)} per stay · fully refundable if no damage is found.</p>
        </div>
        <strong>{formatNaira(cautionTotal)}</strong>
      </div>

      <div className="booking-total">
        <span>Total due now</span>
        <strong>{formatNaira(grandTotal)}</strong>
      </div>

      {error ? <p className="form-error">{error}</p> : null}

      <Link
        href={checkoutHref}
        className={canContinue ? "btn btn-primary booking-cta" : "btn btn-primary booking-cta is-disabled"}
        aria-disabled={!canContinue}
        onClick={handleContinue}
      >
        Continue to checkout
      </Link>
    </aside>
  );
}
