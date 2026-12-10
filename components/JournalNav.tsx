import Link from "next/link";
import LogoPLM from "@/components/LogoPLM";
import styles from "@/app/journal.module.css";

export default function JournalNav({ current }: { current: "home" | "week" }) {
  return (
    <header className={styles.top}>
      <Link href="/" aria-label="PLM+ Home"><LogoPLM size={42} /></Link>
      <nav className={styles.links} aria-label="PLM+ navigation">
        <Link href="/" aria-current={current === "home" ? "page" : undefined}>Home</Link>
        <Link href="/this-week" aria-current={current === "week" ? "page" : undefined}>This Week</Link>
        <Link href="/survey">Reflect</Link>
        <Link href="/this-week#history">History</Link>
      </nav>
    </header>
  );
}
