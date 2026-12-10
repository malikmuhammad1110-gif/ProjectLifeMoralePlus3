"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import JournalNav from "@/components/JournalNav";
import {
  formatWeeklyDate, readWeeklyPlan, reviewStatus, type WeeklyPlan,
} from "@/lib/weekly";
import styles from "./journal.module.css";

type HomeView = { plan: WeeklyPlan | null; hasReflection: boolean };

export default function Home() {
  const [view, setView] = useState<HomeView | null>(null);

  useEffect(() => {
    function refresh() {
      try {
        const hasReflection = !!localStorage.getItem("LMI_RESULT");
        const plan = readWeeklyPlan();
        setView({ plan, hasReflection });
      } catch {
        setView({ plan: null, hasReflection: false });
      }
    }
    refresh();
    window.addEventListener("pageshow", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("pageshow", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  const plan = view?.plan;
  const action = plan?.action;
  const latest = plan?.history[0];
  const returning = view?.hasReflection || plan?.baseline || action || latest;
  const review = action ? reviewStatus(action.reviewDate) : null;
  const due = review === "today" || review === "overdue";

  return (
    <main className={styles.shell}>
      <JournalNav current="home" />

      {!view ? (
        <section className={styles.hero} aria-busy="true">
          <h1>Project Life Morale</h1>
          <p role="status">Loading your home screen…</p>
        </section>
      ) : returning ? (
        <>
          <section className={styles.hero}>
            <h1>This Week</h1>
            {action ? (
              <>
                <h2>{action.text}</h2>
                <p className={due ? styles.due : undefined}>
                  {review === "today" ? "Review due today" : review === "overdue"
                    ? `Review was due ${formatWeeklyDate(action.reviewDate)}`
                    : `Review on ${formatWeeklyDate(action.reviewDate)}`}
                </p>
                <div className={styles.actions}>
                  <Link className={styles.primary} href={due ? "/this-week#check-in" : "/this-week"}>
                    {due ? "Check in" : "View weekly plan"}
                  </Link>
                  <Link className={styles.secondary} href="/this-week#action">Edit action</Link>
                </div>
              </>
            ) : (
              <>
                <p>Choose one change you can try this week.</p>
                <div className={styles.actions}>
                  <Link className={styles.primary} href="/this-week#action">Choose an action</Link>
                  {view.hasReflection && <Link className={styles.secondary} href="/next-steps">See suggestions</Link>}
                </div>
              </>
            )}
          </section>

          <div className={styles.grid}>
            <section className={styles.card}>
              <h2>Latest check-in</h2>
              {latest ? (
                <>
                  <p className={styles.metric}>{latest.morale}/10</p>
                  <p className={styles.muted}>{formatWeeklyDate(latest.date)} · Self-rated morale</p>
                  <p>{latest.outcome} · {latest.action}</p>
                  <Link href="/this-week#history">View check-in history</Link>
                </>
              ) : <p className={styles.muted}>Your first rating will appear here after you check in.</p>}
            </section>
            <section className={styles.card}>
              <h2>Reflection</h2>
              {plan?.baseline && (
                <>
                  <p className={styles.metric}>{plan.baseline.score.toFixed(2)} LMI</p>
                  <p className={styles.muted}>First saved reflection · {formatWeeklyDate(plan.baseline.date)}</p>
                </>
              )}
              {view.hasReflection
                ? <Link href="/results">View reflection results</Link>
                : <Link href="/survey">Start a reflection</Link>}
            </section>
          </div>
        </>
      ) : (
        <>
          <section className={styles.hero}>
            <h1>Understand what shapes your morale.</h1>
            <p>Reflect on how your time, relationships, responsibilities, and recovery affect how life feels.</p>
            <div className={styles.actions}>
              <Link className={styles.primary} href="/survey">Start reflection</Link>
              <Link className={styles.secondary} href="/next-steps">Preview Next Steps</Link>
            </div>
          </section>
          <div className={styles.grid}>
            <section className={styles.card}>
              <h2>Life Morale Index</h2>
              <p className={styles.muted}>See which areas of your life lift your morale and which drain it.</p>
            </section>
            <section className={styles.card}>
              <h2>Time and emotional load</h2>
              <p className={styles.muted}>Map where your time goes and see how the effects of an experience can carry into the rest of your week.</p>
            </section>
            <section className={styles.card}>
              <h2>One weekly action</h2>
              <p className={styles.muted}>Pick a small change after your reflection and check in on how it went.</p>
            </section>
          </div>
        </>
      )}
    </main>
  );
}
