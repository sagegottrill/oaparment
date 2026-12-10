"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  addCalendarDays,
  cautionFeeForStay,
  checkoutFromLastNight,
  formatNaira,
  lastNightFromCheckout,
  nightsThroughLastNight,
  suites,
  type SuiteProduct,
} from "@/lib/suites";
import {
  closedNightsForStay,
  closedRangeFor,
  closedStayMessage,
  formatClosedNight,
  type ClosedRange,
} from "@/lib/closed-dates";

type SuiteChoice = "unit-a" | "unit-b" | "both";

type Availability = {
  "unit-a": boolean;
  "unit-b": boolean;
};

function toInputDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatLongDate(value: string) {
  return new Date(`${value}T12:00:00`).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function resolveChoice(choice: SuiteChoice): {
  suite: SuiteProduct;
  rooms: number;
  label: string;
  maxGuests: number;
} {
  if (choice === "both") {
    const suite = suites[0];
    return {
      suite,
      rooms: 2,
      label: "Unit A + Unit B",
      maxGuests: suite.maxGuests * 2,
    };
  }
  const suite = suites.find((item) => item.id === choice) ?? suites[0];
  return {
    suite,
    rooms: 1,
    label: choice === "unit-a" ? "Unit A" : "Unit B",
    maxGuests: suite.maxGuests,
  };
}

type BookingPanelProps = {
  initialSuite?: SuiteProduct;
  embedded?: boolean;
};

export default function BookingPanel({ initialSuite, embedded = false }: BookingPanelProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const today = useMemo(() => toInputDate(new Date()), []);

  const [choice, setChoice] = useState<SuiteChoice>(() => {
    if (initialSuite?.id === "unit-b") return "unit-b";
    if (initialSuite?.id === "unit-a") return "unit-a";
    return "unit-a";
  });
  const [checkIn, setCheckIn] = useState(today);
  const [lastNight, setLastNight] = useState(addCalendarDays(today, 1));
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [error, setError] = useState("");
  const [hydratedFromUrl, setHydratedFromUrl] = useState(false);
  const [availability, setAvailability] = useState<Availability | null>(null);
  const [closedRanges, setClosedRanges] = useState<ClosedRange[]>([]);

  const { suite, rooms, label, maxGuests } = resolveChoice(choice);
  const nights = nightsThroughLastNight(checkIn, lastNight);
  const checkOut = checkoutFromLastNight(lastNight);
  const closedMessage = closedStayMessage(
    closedNightsForStay(checkIn, lastNight, closedRanges)
  );
  const guestCount = adults + children;
  const stayTotal = suite.pricePerNight * Math.max(nights, 1) * rooms;
  const cautionTotal = cautionFeeForStay(suite.cautionFee);
  const grandTotal = stayTotal + cautionTotal;
  const canContinue = nights >= 1 && guestCount >= 1 && guestCount <= maxGuests && !closedMessage;

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/suites/availability")
      .then((response) => response.json())
      .then((payload: { availability?: Availability; closedRanges?: ClosedRange[] }) => {
        if (cancelled || !payload.availability) return;
        setAvailability(payload.availability);
        setClosedRanges(payload.closedRanges ?? []);
      })
      .catch(() => {
        if (!cancelled) setAvailability({ "unit-a": true, "unit-b": true });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!availability) return;
    const bookable =
      choice === "both"
        ? availability["unit-a"] && availability["unit-b"]
        : availability[choice];
    if (bookable) return;

    if (availability["unit-a"]) setChoice("unit-a");
    else if (availability["unit-b"]) setChoice("unit-b");
  }, [availability, choice]);

  useEffect(() => {
    if (initialSuite?.id === "unit-a" || initialSuite?.id === "unit-b") {
      setChoice(initialSuite.id);
    }
  }, [initialSuite?.id]);

  useEffect(() => {
    if (hydratedFromUrl || embedded) return;
    const suiteParam = searchParams.get("suite");
    const roomsParam = Number(searchParams.get("rooms") ?? 1);
    const checkInParam = searchParams.get("checkIn");
    const checkOutParam = searchParams.get("checkOut");
    const adultsParam = Number(searchParams.get("adults") ?? 0);
    const childrenParam = Number(searchParams.get("children") ?? 0);

    if (roomsParam >= 2 || suiteParam === "both") setChoice("both");
    else if (suiteParam === "unit-b") setChoice("unit-b");
    else if (suiteParam === "unit-a") setChoice("unit-a");

    if (checkInParam) setCheckIn(checkInParam);
    if (checkOutParam) {
      const nextIn = checkInParam ?? today;
      const nextLast = lastNightFromCheckout(checkOutParam);
      setLastNight(nightsThroughLastNight(nextIn, nextLast) < 1 ? nextIn : nextLast);
    } else if (checkInParam) {
      setLastNight(addCalendarDays(checkInParam, 1));
    }
    if (adultsParam >= 1) setAdults(adultsParam);
    if (childrenParam >= 0 && searchParams.has("children")) setChildren(childrenParam);
    setHydratedFromUrl(true);
  }, [embedded, hydratedFromUrl, searchParams, today]);

  function bumpGuests(kind: "adults" | "children", delta: number) {
    if (kind === "adults") {
      const next = Math.min(maxGuests, Math.max(1, adults + delta));
      if (next + children > maxGuests) {
        setChildren(Math.max(0, maxGuests - next));
      }
      setAdults(next);
    } else {
      const next = Math.min(maxGuests - adults, Math.max(0, children + delta));
      setChildren(next);
    }
    setError("");
  }

  function selectChoice(next: SuiteChoice) {
    if (availability) {
      const bookable =
        next === "both"
          ? availability["unit-a"] && availability["unit-b"]
          : availability[next];
      if (!bookable) {
        setError("That suite is currently unavailable.");
        return;
      }
    }
    setChoice(next);
    const resolved = resolveChoice(next);
    if (adults + children > resolved.maxGuests) {
      setAdults(Math.min(adults, resolved.maxGuests));
      setChildren(Math.max(0, Math.min(children, resolved.maxGuests - Math.min(adults, resolved.maxGuests))));
    }
    setError("");
  }

  function continueToCheckout() {
    if (closedMessage) {
      setError(closedMessage);
      return;
    }
    if (availability) {
      const bookable =
        choice === "both"
          ? availability["unit-a"] && availability["unit-b"]
          : availability[choice];
      if (!bookable) {
        setError("That suite is currently unavailable.");
        return;
      }
    }
    if (!canContinue) {
      if (nights < 1) setError("Choose a last night on or after check-in.");
      else if (guestCount > maxGuests) setError(`This selection allows up to ${maxGuests} guests.`);
      else setError("Complete your stay details to continue.");
      return;
    }

    const href = `/checkout?suite=${suite.id}&checkIn=${checkIn}&checkOut=${checkOut}&nights=${Math.max(nights, 1)}&rooms=${rooms}&adults=${adults}&children=${children}${choice === "both" ? "&both=1" : ""}`;
    router.push(href);
  }

  const pickerOptions = (
    [
      {
        id: "unit-a" as const,
        title: "Unit A",
        detail: `${formatNaira(suites[0].pricePerNight)}/night · up to 6 guests`,
        image: suites[0].images[0],
        bookable: availability ? availability["unit-a"] : true,
      },
      {
        id: "unit-b" as const,
        title: "Unit B",
        detail: `${formatNaira(suites[1].pricePerNight)}/night · up to 6 guests`,
        image: suites[1].images[0],
        bookable: availability ? availability["unit-b"] : true,
      },
      {
        id: "both" as const,
        title: "Both suites",
        detail: `${formatNaira(suites[0].pricePerNight * 2)}/night · ₦50,000 caution`,
        image: suites[0].images[1] ?? suites[0].images[0],
        bookable: availability ? availability["unit-a"] && availability["unit-b"] : true,
      },
    ] as const
  ).filter((item) => item.bookable);

  const noneBookable = availability !== null && !availability["unit-a"] && !availability["unit-b"];

  return (
    <div className={embedded ? "booking-panel is-embedded" : "booking-panel"}>
      {!embedded ? (
        <div className="booking-panel-intro">
          <p className="eyebrow">Book your stay</p>
          <h2>Pick a suite, dates & guests</h2>
          <p>Reserve Unit A, Unit B, or both premium suites — then pay securely with Flutterwave.</p>
        </div>
      ) : null}

      {noneBookable ? (
        <p className="form-error">No suites are available to book right now. Please check back soon.</p>
      ) : (
        <>
          <div
            className={
              embedded
                ? `booking-suite-picker is-compact ${pickerOptions.length >= 3 ? "has-three" : ""}`
                : `booking-suite-picker ${pickerOptions.length >= 3 ? "has-three" : ""}`
            }
          >
            {pickerOptions.map((item) => (
              <button
                key={item.id}
                type="button"
                className={item.id === choice ? "booking-suite-option active" : "booking-suite-option"}
                onClick={() => selectChoice(item.id)}
              >
                {embedded ? null : (
                  <span className="booking-suite-option-media" style={{ backgroundImage: `url(${item.image})` }} />
                )}
                <span className="booking-suite-option-copy">
                  <strong>{item.title}</strong>
                  {embedded ? null : <small>{item.detail}</small>}
                </span>
              </button>
            ))}
          </div>

          <div className="booking-panel-grid">
            <div className="booking-panel-controls">
              <div className="booking-date-grid">
                <label className="booking-date-card">
                  <span>Check in</span>
                  <strong>{formatLongDate(checkIn)}</strong>
                  <input
                    className="booking-date-native"
                    type="date"
                    value={checkIn}
                    min={today}
                    aria-label="Check-in date"
                    onChange={(event) => {
                      const nextIn = event.target.value || today;
                      if (closedRangeFor(nextIn, closedRanges)) {
                        setError(`We are closed on ${formatClosedNight(nextIn)}. Please choose other dates.`);
                        return;
                      }
                      setCheckIn(nextIn);
                      setError("");
                      if (nightsThroughLastNight(nextIn, lastNight) < 1) setLastNight(nextIn);
                    }}
                  />
                </label>

                <div className="booking-nights-badge" aria-live="polite">
                  <strong>{Math.max(nights, 1)}</strong>
                  <span>{Math.max(nights, 1) === 1 ? "night" : "nights"}</span>
                </div>

                <label className="booking-date-card">
                  <span>Last night</span>
                  <strong>{formatLongDate(lastNight)}</strong>
                  <input
                    className="booking-date-native"
                    type="date"
                    value={lastNight}
                    min={checkIn}
                    aria-label="Last night in the suite"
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

              <div className="booking-stepper-card">
                <div className="booking-stepper-row">
                  <div>
                    <strong>Adults</strong>
                    <small>
                      Up to {maxGuests} guests for {label}
                    </small>
                  </div>
                  <div className="booking-stepper-controls">
                    <button
                      type="button"
                      aria-label="Fewer adults"
                      disabled={adults <= 1}
                      onClick={() => bumpGuests("adults", -1)}
                    >
                      –
                    </button>
                    <strong>{adults}</strong>
                    <button
                      type="button"
                      aria-label="More adults"
                      disabled={adults + children >= maxGuests}
                      onClick={() => bumpGuests("adults", 1)}
                    >
                      +
                    </button>
                  </div>
                </div>
                <div className="booking-stepper-row">
                  <div>
                    <strong>Children</strong>
                    <small>Optional</small>
                  </div>
                  <div className="booking-stepper-controls">
                    <button
                      type="button"
                      aria-label="Fewer children"
                      disabled={children <= 0}
                      onClick={() => bumpGuests("children", -1)}
                    >
                      –
                    </button>
                    <strong>{children}</strong>
                    <button
                      type="button"
                      aria-label="More children"
                      disabled={adults + children >= maxGuests}
                      onClick={() => bumpGuests("children", 1)}
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="booking-summary-card">
              <p className="booking-summary-kicker">Stay summary</p>
              <h3>{choice === "both" ? "Both premium suites" : suite.title}</h3>
              <ul>
                <li>
                  <span>Selection</span>
                  <strong>{label}</strong>
                </li>
                <li>
                  <span>Dates</span>
                  <strong>
                    {formatLongDate(checkIn)} through {formatLongDate(lastNight)} night · leave{" "}
                    {formatLongDate(checkOut)} 11:00 AM
                  </strong>
                </li>
                <li>
                  <span>Guests</span>
                  <strong>
                    {adults} adults{children ? ` · ${children} children` : ""}
                  </strong>
                </li>
                <li>
                  <span>Stay total</span>
                  <strong>{formatNaira(stayTotal)}</strong>
                </li>
                <li>
                  <span>Caution fee</span>
                  <strong>{formatNaira(cautionTotal)}</strong>
                </li>
                <li className="booking-summary-total">
                  <span>Total due now</span>
                  <strong>{formatNaira(grandTotal)}</strong>
                </li>
              </ul>

              {error ? <p className="form-error">{error}</p> : null}

              <button
                type="button"
                className={canContinue ? "btn btn-primary booking-cta" : "btn btn-primary booking-cta is-disabled"}
                aria-disabled={!canContinue}
                onClick={continueToCheckout}
              >
                Continue to secure checkout
              </button>
              <p className="booking-summary-note">Pay with Flutterwave · WhatsApp support available</p>
              {embedded ? null : choice !== "both" ? (
                <Link href={`/rooms/${suite.id}`} className="booking-suite-link">
                  View suite photos & details →
                </Link>
              ) : (
                <Link href="/our-apartments" className="booking-suite-link">
                  Compare Unit A & Unit B →
                </Link>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
