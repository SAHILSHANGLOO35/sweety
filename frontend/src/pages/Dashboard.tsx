import { useCallback, useEffect, useState, type FormEvent } from "react";
import axios from "axios";

import { readingService } from "../services/reading.service";
import { reportService } from "../services/report.service";
import type { Reading, ReadingSlot } from "../types/reading";
import type { Report } from "../types/report";
import { useAuth } from "../hooks/useAuth";

const SLOTS: Record<ReadingSlot, string> = {
  MORNING: "Morning",
  AFTER_BREAKFAST: "After Breakfast",
  AFTER_LUNCH: "After Lunch",
  AFTER_DINNER: "After Dinner",
};

const today = () => {
  const d = new Date();

  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 10);
};

// Colors are explicit (not theme tokens) so text and background always contrast.
const card =
  "rounded-xl border border-slate-200 bg-white p-5 text-slate-900 shadow-sm";

const input =
  "mt-1 w-full rounded-lg border border-slate-400 bg-white p-2.5 text-slate-900 [color-scheme:light] placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-700";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2";

const primaryButton = `rounded-lg bg-teal-700 p-2.5 font-medium text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-600 sm:col-span-2 lg:col-span-3 ${focusRing}`;

const secondaryButton = `rounded-lg border border-slate-400 bg-white px-4 py-2 text-sm text-slate-800 hover:bg-slate-100 hover:text-slate-950 ${focusRing}`;

const textButton = `rounded-md px-2 py-1 text-sm font-medium ${focusRing}`;

const getErrorMessage = (error: unknown, fallback: string) => {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data;

    if (!error.response) {
      return `Cannot connect to backend: ${error.message}`;
    }

    const validationErrors = Array.isArray(data?.errors)
      ? data.errors
          .map((item: any) => item.message || item.msg)
          .filter(Boolean)
          .join(", ")
      : "";

    const message =
      data?.message || data?.error || validationErrors || fallback;

    return `${message}`;
  }

  return error instanceof Error ? error.message : fallback;
};

function Stats({ title, report }: { title: string; report: Report | null }) {
  const items = [
    ["Readings", report?.totalReadings ?? 0],
    ["Average", report?.average ?? "—"],
    ["Highest", report?.highest ?? "—"],
    ["Lowest", report?.lowest ?? "—"],
  ];

  return (
    <section className={card}>
      <h2 className="font-semibold">{title}</h2>

      <div className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {items.map(([label, value]) => (
          <div key={label}>
            <p className="text-sm text-slate-600">{label}</p>
            <p className="text-2xl font-semibold">{value}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function Dashboard() {
  const { user, logout } = useAuth();

  // Dashboard data
  const [readings, setReadings] = useState<Reading[]>([]);
  const [monthly, setMonthly] = useState<Report | null>(null);
  const [previous, setPrevious] = useState<Report | null>(null);
  const [dailyReport, setDailyReport] = useState<Report | null>(null);

  // Add reading form
  const [date, setDate] = useState(today);
  const [slot, setSlot] = useState<ReadingSlot>("MORNING");
  const [value, setValue] = useState("");

  // Edit reading form
  const [editing, setEditing] = useState<Reading | null>(null);
  const [editDate, setEditDate] = useState("");
  const [editSlot, setEditSlot] = useState<ReadingSlot>("MORNING");
  const [editValue, setEditValue] = useState("");

  // UI states
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Load readings and monthly reports
  const load = useCallback(async () => {
    setLoading(true);

    const results = await Promise.allSettled([
      readingService.getAll(),
      reportService.getMonthly(),
      reportService.getPreviousMonth(),
    ]);

    const problems: string[] = [];

    if (results[0].status === "fulfilled") {
      setReadings(results[0].value);
    } else {
      problems.push(
        `Readings: ${getErrorMessage(results[0].reason, "Could not load readings.")}`,
      );
    }

    if (results[1].status === "fulfilled") {
      setMonthly(results[1].value);
    } else {
      problems.push(
        `This month: ${getErrorMessage(results[1].reason, "Could not load monthly report.")}`,
      );
    }

    if (results[2].status === "fulfilled") {
      setPrevious(results[2].value);
    } else {
      problems.push(
        `Previous month: ${getErrorMessage(results[2].reason, "Could not load previous report.")}`,
      );
    }

    setError(problems.join(" | "));
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Load daily report whenever the selected date changes
  useEffect(() => {
    let cancelled = false;

    reportService
      .getDaily(date)
      .then((report) => {
        if (!cancelled) {
          setDailyReport(report);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setDailyReport(null);
          setError(getErrorMessage(err, "Could not load daily report."));
        }
      });

    return () => {
      cancelled = true;
    };
  }, [date]);

  // Add reading
  const handleAdd = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const numericValue = Number(value);

    if (!Number.isInteger(numericValue) || numericValue <= 0) {
      setError("Please enter a valid positive whole number.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      await readingService.create({
        date,
        slot,
        value: numericValue,
      });

      setValue("");
      await load();

      // Refresh daily report too
      const report = await reportService.getDaily(date);
      setDailyReport(report);
    } catch (err) {
      setError(getErrorMessage(err, "Could not add reading."));
    } finally {
      setSaving(false);
    }
  };

  // Delete reading
  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this reading?")) {
      return;
    }

    try {
      setError("");

      await readingService.delete(id);
      await load();

      const report = await reportService.getDaily(date);
      setDailyReport(report);
    } catch (err) {
      setError(getErrorMessage(err, "Could not delete reading."));
    }
  };

  // Prepare edit form
  const startEditing = (reading: Reading) => {
    setEditing(reading);
    setEditDate(String(reading.date).slice(0, 10));
    setEditSlot(reading.slot);
    setEditValue(String(reading.value));
    setError("");
  };

  // Update reading
  const handleUpdate = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!editing) return;

    const numericValue = Number(editValue);

    if (!Number.isInteger(numericValue) || numericValue <= 0) {
      setError("Please enter a valid positive whole number.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      await readingService.update(editing.id, {
        date: editDate,
        slot: editSlot,
        value: numericValue,
      });

      setEditing(null);
      await load();

      const report = await reportService.getDaily(date);
      setDailyReport(report);
    } catch (err) {
      setError(getErrorMessage(err, "Could not update reading."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-100 p-4 text-slate-900 md:p-10">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Header */}
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-teal-800">Sweety</h1>
            <p className="text-sm text-slate-600">Welcome back, {user?.name}</p>
          </div>

          <button type="button" onClick={logout} className={secondaryButton}>
            Logout
          </button>
        </header>

        {/* Errors */}
        {error && (
          <div
            role="alert"
            className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-800"
          >
            <div className="flex items-start justify-between gap-3">
              <p>{error}</p>
              <button
                type="button"
                aria-label="Dismiss error"
                onClick={() => setError("")}
                className={`${textButton} hover:bg-red-100`}
              >
                ✕
              </button>
            </div>
          </div>
        )}

        {loading && (
          <p className="text-sm text-slate-600">Refreshing dashboard...</p>
        )}

        {/* Add Reading */}
        <section className={card}>
          <h2 className="font-semibold">Add a reading</h2>

          <form
            onSubmit={handleAdd}
            className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            <label className="text-sm font-medium">
              Date
              <input
                type="date"
                required
                value={date}
                max={today()}
                className={input}
                onChange={(e) => setDate(e.target.value)}
              />
            </label>

            <label className="text-sm font-medium">
              Slot
              <select
                value={slot}
                className={input}
                onChange={(e) => setSlot(e.target.value as ReadingSlot)}
              >
                {Object.entries(SLOTS).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </label>

            <label className="text-sm font-medium">
              Glucose (mg/dL)
              <input
                type="number"
                min="1"
                step="1"
                required
                value={value}
                placeholder="e.g. 110"
                className={input}
                onChange={(e) => setValue(e.target.value)}
              />
            </label>

            <button type="submit" disabled={saving} className={primaryButton}>
              {saving ? "Saving..." : "Add reading"}
            </button>
          </form>
        </section>

        {/* Reports */}
        <Stats title="Daily overview (mg/dL)" report={dailyReport} />
        <Stats title="This month (mg/dL)" report={monthly} />
        <Stats title="Previous month (mg/dL)" report={previous} />

        {/* Edit Reading */}
        {editing && (
          <section className={card}>
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Edit reading</h2>

              <button
                type="button"
                onClick={() => setEditing(null)}
                className={secondaryButton}
              >
                Cancel
              </button>
            </div>

            <form
              onSubmit={handleUpdate}
              className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
            >
              <label className="text-sm font-medium">
                Date
                <input
                  type="date"
                  required
                  max={today()}
                  value={editDate}
                  className={input}
                  onChange={(e) => setEditDate(e.target.value)}
                />
              </label>

              <label className="text-sm font-medium">
                Slot
                <select
                  value={editSlot}
                  className={input}
                  onChange={(e) => setEditSlot(e.target.value as ReadingSlot)}
                >
                  {Object.entries(SLOTS).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="text-sm font-medium">
                Glucose (mg/dL)
                <input
                  type="number"
                  min="1"
                  step="1"
                  required
                  value={editValue}
                  className={input}
                  onChange={(e) => setEditValue(e.target.value)}
                />
              </label>

              <button type="submit" disabled={saving} className={primaryButton}>
                {saving ? "Updating..." : "Save changes"}
              </button>
            </form>
          </section>
        )}

        {/* Reading History */}
        <section className={card}>
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Reading history</h2>
            <span className="text-sm text-slate-600">
              {readings.length} readings
            </span>
          </div>

          {!loading && readings.length === 0 && (
            <p className="mt-3 text-sm text-slate-600">
              No readings to show. Add your first reading above.
            </p>
          )}

          <ul className="mt-3 divide-y divide-slate-200">
            {readings.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center gap-3 py-4">
                <div>
                  <p className="font-medium">{SLOTS[r.slot] ?? r.slot}</p>
                  <p className="text-sm text-slate-600">
                    {String(r.date).slice(0, 10)}
                  </p>
                </div>

                <p className="ml-auto font-semibold">{r.value} mg/dL</p>

                <button
                  type="button"
                  onClick={() => startEditing(r)}
                  className={`${textButton} text-teal-800 hover:bg-teal-50`}
                >
                  Edit
                </button>

                <button
                  type="button"
                  onClick={() => handleDelete(r.id)}
                  className={`${textButton} text-red-700 hover:bg-red-50`}
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
