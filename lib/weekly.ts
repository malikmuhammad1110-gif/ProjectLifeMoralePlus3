export type Baseline = {
  date: string;
  score: number;
  pressure?: string;
  support?: string;
};

type Action = { text: string; reviewDate: string };
export type CheckIn = {
  date: string;
  action: string;
  outcome: "Tried it" | "Partly tried it" | "Did not try it";
  morale: number;
  notes: string;
};

export type WeeklyPlan = {
  baseline: Baseline | null;
  action: Action | null;
  history: CheckIn[];
};

const storageKey = "PLM_WEEKLY_PLAN_V1";

export function readWeeklyPlan(): WeeklyPlan {
  const saved = localStorage.getItem(storageKey);
  if (saved) return JSON.parse(saved) as WeeklyPlan;
  return { baseline: null, action: null, history: [] };
}

export function writeWeeklyPlan(plan: WeeklyPlan) {
  localStorage.setItem(storageKey, JSON.stringify(plan));
}

export function rememberBaseline(baseline: Baseline) {
  const plan = readWeeklyPlan();
  if (!plan.baseline) writeWeeklyPlan({ ...plan, baseline });
}

export function dateInputValue(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function nextReviewDate(today = new Date()) {
  const date = new Date(today);
  date.setDate(date.getDate() + 7);
  return dateInputValue(date);
}

export function reviewStatus(reviewDate: string, today = new Date()) {
  const currentDay = dateInputValue(today);
  if (reviewDate < currentDay) return "overdue";
  if (reviewDate === currentDay) return "today";
  return "upcoming";
}

export function formatWeeklyDate(day: string) {
  return new Intl.DateTimeFormat(undefined, {
    month: "short", day: "numeric", year: "numeric",
  }).format(new Date(`${day}T12:00:00`));
}
