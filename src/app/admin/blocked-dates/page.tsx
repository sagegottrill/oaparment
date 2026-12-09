"use client";

import { useEffect, useState, useTransition } from "react";
import { formatClosedNight } from "@/lib/closed-dates";
import { createClient } from "@/lib/supabase/client";
import type { ClosedDate } from "@/lib/supabase/types";

function today() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

export default function AdminBlockedDatesPage() {
  const [rows, setRows] = useState<ClosedDate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const [startDate, setStartDate] = useState(today());
  const [endDate, setEndDate] = useState(today());
  const [reason, setReason] = useState("Closed for bookings");

  async function fetchRows() {
    const supabase = createClient();
    return supabase.from("closed_dates").select("*").order("start_date");
  }

  async function load() {
    setLoading(true);
    const { data, error: loadError } = await fetchRows();
    if (loadError) setError(loadError.message);
    else setRows(data ?? []);
    setLoading(false);
  }

  useEffect(() => {
    let active = true;
    void fetchRows().then(({ data, error: loadError }) => {
      if (!active) return;
      if (loadError) setError(loadError.message);
      else setRows(data ?? []);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  function addDates() {
    startTransition(async () => {
      setError("");
      const response = await fetch("/api/admin/blocked-dates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ startDate, endDate: endDate || startDate, reason }),
      });
      const payload = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(payload.error ?? "Could not block those dates");
        return;
      }
      await load();
    });
  }

  function removeDates(id: string) {
    startTransition(async () => {
      setError("");
      const response = await fetch(`/api/admin/blocked-dates?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const payload = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(payload.error ?? "Could not remove that block");
        return;
      }
      await load();
    });
  }

  return (
    <div>
      <div className="admin-page-head">
        <h1>Blocked dates</h1>
      </div>
      <p>
        A blocked night cannot be booked on any suite. Guests check out on the morning after the last
        blocked night.
      </p>
      {error ? <p className="form-error">{error}</p> : null}

      <div className="card admin-panel" style={{ marginBottom: "var(--spacing-2xl)" }}>
        <h2 style={{ marginTop: 0 }}>Block new dates</h2>
        <div className="flex gap-sm" style={{ flexWrap: "wrap", alignItems: "flex-end" }}>
          <label>
            <span>First night</span>
            <input
              className="input input-compact"
              type="date"
              value={startDate}
              onChange={(event) => {
                const next = event.target.value || today();
                setStartDate(next);
                if (endDate < next) setEndDate(next);
              }}
            />
          </label>
          <label>
            <span>Last night</span>
            <input
              className="input input-compact"
              type="date"
              value={endDate}
              min={startDate}
              onChange={(event) => setEndDate(event.target.value || startDate)}
            />
          </label>
          <label>
            <span>Note (optional)</span>
            <input
              className="input input-compact"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder="Closed for bookings"
            />
          </label>
          <button
            className="btn btn-primary btn-compact"
            disabled={pending}
            onClick={addDates}
          >
            Block dates
          </button>
        </div>
      </div>

      <div className="card admin-panel">
        {loading ? (
          <p>Loading blocked dates…</p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>From</th>
                  <th>To (last night)</th>
                  <th>Note</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr>
                    <td colSpan={4}>No blocked dates. Every night can be booked.</td>
                  </tr>
                ) : (
                  rows.map((row) => (
                    <tr key={row.id}>
                      <td>{formatClosedNight(row.start_date)}</td>
                      <td>{formatClosedNight(row.end_date)}</td>
                      <td>{row.reason}</td>
                      <td>
                        <button
                          className="btn btn-outline btn-compact btn-danger"
                          disabled={pending}
                          onClick={() => removeDates(row.id)}
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
