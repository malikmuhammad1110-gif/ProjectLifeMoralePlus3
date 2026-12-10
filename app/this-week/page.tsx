"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import JournalNav from "@/components/JournalNav";
import journal from "../journal.module.css";
import {
  dateInputValue,
  formatWeeklyDate,
  reviewStatus,
  nextReviewDate,
  readWeeklyPlan,
  writeWeeklyPlan,
  type CheckIn,
  type WeeklyPlan,
} from "@/lib/weekly";
import styles from "./weekly.module.css";

const outcomes = ["Tried it", "Partly tried it", "Did not try it"] as const;
export default function ThisWeekPage() {
  const [plan, setPlan] = useState<WeeklyPlan | null>(null);
  const [action, setAction] = useState("");
  const [reviewDate, setReviewDate] = useState("");
  const [outcome, setOutcome] = useState<CheckIn["outcome"]>("Tried it");
  const [morale, setMorale] = useState("");
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState(false);

  useEffect(() => {
    try {
      const current = readWeeklyPlan();
      const suggestion = new URLSearchParams(window.location.search).get("suggestion");
      setPlan(current);
      setAction(suggestion?.slice(0, 240) || current.action?.text || "");
      setReviewDate(current.action?.reviewDate || nextReviewDate());
    } catch {
      setError(true);
      setStatus("This browser could not open your weekly plan.");
    }
  }, []);

  useEffect(() => {
    if (!plan || !window.location.hash) return;
    const target = document.getElementById(window.location.hash.slice(1));
    target?.scrollIntoView();
  }, [plan]);

  function save(update: (current: WeeklyPlan) => WeeklyPlan, message: string) {
    try {
      const updated = update(readWeeklyPlan());
      writeWeeklyPlan(updated);
      setPlan(updated);
      setError(false);
      setStatus(message);
      return true;
    } catch {
      setError(true);
      setStatus("Your change could not be saved. The form is still here so you can try again.");
      return false;
    }
  }

  function saveAction(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = action.trim();
    if (!text || !reviewDate) return;
    save((current) => ({ ...current, action: { text, reviewDate } }), "Weekly action saved.");
  }

  function saveCheckIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const active = plan?.action;
    const rating = Number(morale);
    if (!active || !morale || !Number.isInteger(rating) || rating < 0 || rating > 10) return;

    const checkIn: CheckIn = {
      date: dateInputValue(new Date()),
      action: active.text,
      outcome,
      morale: rating,
      notes: notes.trim(),
    };
    if (save((current) => {
      if (current.action?.text !== active.text || current.action.reviewDate !== active.reviewDate) {
        throw new Error("Weekly action changed in another tab");
      }
      return { ...current, action: null, history: [checkIn, ...current.history] };
    }, "Check-in saved. You can now choose your next action.")) {
      setMorale("");
      setNotes("");
      setOutcome("Tried it");
      setAction("");
      setReviewDate(nextReviewDate());
    }
  }

  const latest = plan?.history[0];
  const previous = plan?.history[1];
  const change = latest && previous ? latest.morale - previous.morale : null;
  const baseline = plan?.baseline;

  return (
    <main className={journal.shell}>
      <JournalNav current="week" />
      <header className={journal.hero}>
        <h1>This Week</h1>
        {plan?.action ? (
          <>
            <h2>{plan.action.text}</h2>
            <p className={reviewStatus(plan.action.reviewDate) !== "upcoming" ? journal.due : undefined}>
              {reviewStatus(plan.action.reviewDate) === "today" ? "Review due today" :
                reviewStatus(plan.action.reviewDate) === "overdue" ? `Review was due ${formatWeeklyDate(plan.action.reviewDate)}` :
                  `Review on ${formatWeeklyDate(plan.action.reviewDate)}`}
            </p>
            <div className={journal.actions}>
              <a className={journal.primary} href="#check-in">Check in</a>
              <a className={journal.secondary} href="#action">Edit action</a>
            </div>
          </>
        ) : <p>Choose one change to try, then check in to see how the week felt.</p>}
      </header>

      {status && <p className={journal.card} role={error ? "alert" : "status"}>{status}</p>}
      {!plan && !error && <p role="status">Loading your weekly plan…</p>}

      {plan && (
        <>
          <section className={journal.grid} aria-label="Morale overview">
            <article className={journal.card}>
              <h2>First reflection</h2>
              {baseline ? (
                <>
                  <p className={journal.metric}>{baseline.score.toFixed(2)} LMI</p>
                  <p className={journal.muted}>{formatWeeklyDate(baseline.date)}</p>
                  {baseline.pressure && <p><strong>Biggest drain</strong><br />{baseline.pressure}</p>}
                  {baseline.support && <p><strong>Strongest support</strong><br />{baseline.support}</p>}
                </>
              ) : (
                <Link href="/survey">Complete a reflection to save your baseline</Link>
              )}
            </article>
            <article className={journal.card}>
              <h2>Latest check-in</h2>
              {latest ? (
                <>
                  <p className={journal.metric}>{latest.morale}/10</p>
                  <p className={journal.muted}>{formatWeeklyDate(latest.date)} · Self-rated morale</p>
                  {change !== null && <p>{change === 0 ? "Same rating as the previous check-in." : `${change > 0 ? "+" : ""}${change} points since the previous check-in.`}</p>}
                </>
              ) : <p className={journal.muted}>Your first rating will appear after you check in.</p>}
            </article>
          </section>

          <section id="action" className={`${journal.card} ${journal.section}`}>
            <h2>{plan.action ? "Edit your weekly action" : "Choose your weekly action"}</h2>
            <form className={styles.form} onSubmit={saveAction}>
              <label htmlFor="weekly-action">What will you try?</label>
              <textarea id="weekly-action" required maxLength={240} value={action}
                placeholder="Example: Put my phone away at 10 PM on Sunday."
                onChange={(event) => setAction(event.target.value)} />
              <label htmlFor="review-date">Review date</label>
              <input id="review-date" type="date" required value={reviewDate}
                onChange={(event) => setReviewDate(event.target.value)} />
              <button type="submit" className={journal.primary} disabled={!action.trim()}>Save weekly action</button>
            </form>
          </section>

          {plan.action && (
            <section id="check-in" className={`${journal.card} ${journal.section}`}>
              <h2>Quick check-in</h2>
              <p><strong>{plan.action.text}</strong></p>
              <p className={journal.muted}>Review date {formatWeeklyDate(plan.action.reviewDate)}</p>
              <form className={styles.form} onSubmit={saveCheckIn}>
                <label htmlFor="weekly-outcome">Did you try it?</label>
                <select id="weekly-outcome" value={outcome}
                  onChange={(event) => setOutcome(event.target.value as CheckIn["outcome"])}>
                  {outcomes.map((option) => <option key={option}>{option}</option>)}
                </select>
                <label htmlFor="weekly-morale">How was your morale this week? (0–10)</label>
                <input id="weekly-morale" type="number" required min={0} max={10} step={1}
                  value={morale} onChange={(event) => setMorale(event.target.value)} />
                <label htmlFor="weekly-notes">What changed or got in the way? (optional)</label>
                <textarea id="weekly-notes" maxLength={600} value={notes}
                  onChange={(event) => setNotes(event.target.value)} />
                <button type="submit" className={journal.primary}>Save check-in</button>
              </form>
            </section>
          )}

          <section id="history" className={`${journal.card} ${journal.section}`}>
            <h2>Check-in history</h2>
            {plan.history.length ? (
              <ol className={styles.history}>
                {plan.history.map((entry, index) => (
                  <li key={index}>
                    <p className={journal.muted}>{formatWeeklyDate(entry.date)} · {entry.morale}/10 morale</p>
                    <strong>{entry.action}</strong>
                    <p>{entry.outcome}</p>
                    {entry.notes && <p>{entry.notes}</p>}
                  </li>
                ))}
              </ol>
            ) : <p className={journal.muted}>Completed check-ins will appear here.</p>}
          </section>
        </>
      )}
      <p className={journal.muted}>Your weekly plan and check-ins are saved in this browser.</p>
    </main>
  );
}
