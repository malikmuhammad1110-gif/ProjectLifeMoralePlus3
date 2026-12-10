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
            <h1>Understand the systems shaping your life.</h1>
            <p><strong>Life morale is how equipped and encouraged you feel to handle the demands of your life over time.</strong> It’s shaped by how you spend your time, what you carry emotionally, who supports you, and how well you recover.</p>
            <p>PLM+ helps you see those patterns, choose one change to try this week, and check in on how it went.</p>
            <div className={styles.actions}>
              <Link className={styles.primary} href="/survey">Start reflection</Link>
              <a className={styles.secondary} href="#how-it-works">See how it works</a>
            </div>
          </section>
          <section id="how-it-works" className={styles.section} aria-labelledby="how-it-works-title">
            <h2 id="how-it-works-title">How it works</h2>
            <ol className={styles.steps}>
              <li className={styles.card}>
                <h3>Reflect</h3>
                <p>Answer questions about your life and estimate how you spend a typical 168-hour week.</p>
              </li>
              <li className={styles.card}>
                <h3>See what carries over</h3>
                <p>A hard shift can end at five and still affect how present you are at dinner. PLM+ helps you see which experiences keep lifting or draining you after they end.</p>
              </li>
              <li className={styles.card}>
                <h3>Try one change</h3>
                <p>Use Next Steps to choose an action, set a review date, and check in on how it went.</p>
                <Link href="/next-steps">Preview Next Steps</Link>
              </li>
            </ol>
          </section>
        </>
      )}
      {view && (
        <>
          {returning && <footer className={styles.footer}><a href="#plm-method">About PLM+</a></footer>}
          <section id="plm-method" className={`${styles.card} ${styles.section} ${returning ? styles.returningMethod : ""}`} aria-labelledby="plm-method-title">
            <h2 id="plm-method-title">The PLM+ method</h2>
            <p className={styles.muted}>Your time, relationships, responsibilities, recovery, and sense of purpose affect each other. The reflection helps you see where those patterns show up in your life.</p>
            <dl className={styles.method}>
              <div><dt>Life Morale Index (LMI)</dt><dd>The overall score from your reflection. It gives you a starting point for exploring what’s helping and what’s draining you.</dd></div>
              <div><dt>Residual Influence (RI)</dt><dd>How much an experience continues to affect you after it’s over.</dd></div>
              <div><dt>Emotional Load Index (ELI)</dt><dd>The emotional weather of your current season, including how much pressure you feel you’re carrying.</dd></div>
            </dl>
          </section>
        </>
      )}
    </main>
  );
}
