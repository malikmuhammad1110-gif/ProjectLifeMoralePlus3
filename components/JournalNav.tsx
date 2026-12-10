import Link from "next/link";
import LogoPLM from "@/components/LogoPLM";
import styles from "@/app/journal.module.css";

export default function JournalNav({ current }: { current?: "home" | "week" | "reflect" }) {
  return (
    <header className={styles.top}>
      <Link href="/" className={styles.brand} aria-label="Project Life Morale home">
        <LogoPLM size={42} />
        <span>Project Life Morale</span>
      </Link>
      <nav className={styles.links} aria-label="PLM+ navigation">
        <Link href="/" aria-current={current === "home" ? "page" : undefined}>Home</Link>
        <Link href="/this-week" aria-current={current === "week" ? "page" : undefined}>This Week</Link>
        <Link href="/survey" aria-current={current === "reflect" ? "page" : undefined}>Reflect</Link>
        <Link href="/this-week#history">History</Link>
      </nav>
    </header>
  );
}
