/**
 * Display helpers for account opportunities (Grow) and risks (Protect).
 * Flutter: record_format.dart (pure functions, unit-testable).
 */

import type { AccountOpportunity, AccountRisk, ActivityItem, OpportunityStage, RiskSeverity, RiskUrgency } from "@/lib/types";

const DAY = 86_400_000;

function startOfDay(date: Date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

/** Whole days from a to b (b later = positive). */
export function daysBetween(a: Date, b: Date) {
  return Math.round((startOfDay(b) - startOfDay(a)) / DAY);
}

/** "+$96K", "+$1.2M", "+$900". */
export function formatSignedMoney(amount: number) {
  if (amount >= 1_000_000) return `+$${(amount / 1_000_000).toFixed(amount % 1_000_000 === 0 ? 0 : 1)}M`;
  if (amount >= 1_000) return `+$${Math.round(amount / 1_000)}K`;
  return `+$${amount}`;
}

/** "$85K at risk"-style amount, no sign. */
export function formatMoney(amount: number) {
  return formatSignedMoney(amount).slice(1);
}

export function shortDate(date: Date) {
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

/** "Closes today", "Closes in 2 days", "Closes in 3 months", "Closed 4 days ago". */
export function formatCloses(closeDate: Date, now = new Date()) {
  const days = daysBetween(now, closeDate);
  if (days === 0) return "Closes today";
  if (days < 0) return `Close date passed ${-days === 1 ? "yesterday" : `${-days} days ago`}`;
  if (days === 1) return "Closes tomorrow";
  if (days < 45) return `Closes in ${days} days`;
  const months = Math.round(days / 30);
  return `Closes in ${months} months`;
}

// ── Opportunity stages ────────────────────────────────────────────────────────

export const OPPORTUNITY_STAGES: { id: OpportunityStage; label: string }[] = [
  { id: "prospecting", label: "Prospecting" },
  { id: "qualification", label: "Qualification" },
  { id: "needs-analysis", label: "Needs analysis" },
  { id: "proposal", label: "Proposal" },
  { id: "negotiation", label: "Negotiation" },
  { id: "closed-won", label: "Closed won" },
];

export function stageIndex(stage: OpportunityStage) {
  return OPPORTUNITY_STAGES.findIndex((s) => s.id === stage);
}

export function stageLabel(stage: OpportunityStage) {
  return OPPORTUNITY_STAGES[stageIndex(stage)]?.label ?? stage;
}

// ── Risk severity and urgency ─────────────────────────────────────────────────

export const SEVERITY_ORDER: RiskSeverity[] = ["high", "medium", "low"];
export const URGENCY_ORDER: RiskUrgency[] = ["immediate", "soon", "monitor"];

export const SEVERITY_LABEL: Record<RiskSeverity, string> = { high: "High", medium: "Medium", low: "Low" };
export const URGENCY_LABEL: Record<RiskUrgency, string> = { immediate: "Immediate", soon: "Soon", monitor: "Monitor" };

/** Text color for a severity label. */
export const SEVERITY_TEXT: Record<RiskSeverity, string> = {
  high: "var(--md-sys-color-brand-coral-light)",
  medium: "var(--md-sys-color-warning-light)",
  low: "var(--md-sys-color-text-secondary)",
};

/** Gauge segment fill for a severity (low is a quiet neutral so it doesn't read as "fine"). */
export const SEVERITY_FILL: Record<RiskSeverity, string> = {
  high: "var(--md-sys-color-brand-coral-light)",
  medium: "var(--md-sys-color-warning-light)",
  low: "var(--md-sys-color-text-disabled)",
};

/** Urgency reuses the severity scale: immediate = high color, soon = medium, monitor = low. */
export const URGENCY_TEXT: Record<RiskUrgency, string> = {
  immediate: SEVERITY_TEXT.high,
  soon: SEVERITY_TEXT.medium,
  monitor: SEVERITY_TEXT.low,
};

/** Highest severity among the risks, or null when there are none. */
export function topSeverity(risks: AccountRisk[]): RiskSeverity | null {
  return SEVERITY_ORDER.find((s) => risks.some((r) => r.severity === s)) ?? null;
}

export function sortRisks(risks: AccountRisk[]) {
  return [...risks].sort((a, b) => SEVERITY_ORDER.indexOf(a.severity) - SEVERITY_ORDER.indexOf(b.severity)
    || URGENCY_ORDER.indexOf(a.urgency) - URGENCY_ORDER.indexOf(b.urgency));
}

export function sortOpportunities(opps: AccountOpportunity[]) {
  return [...opps].sort((a, b) => b.amount - a.amount);
}

export function totalAmount(opps: AccountOpportunity[]) {
  return opps.reduce((sum, o) => sum + o.amount, 0);
}

// ── Activities ────────────────────────────────────────────────────────────────

export const ACTIVITY_KIND: Record<ActivityItem["type"], { icon: string; label: string }> = {
  visit: { icon: "storefront", label: "In-person visit" },
  call: { icon: "call", label: "Phone call" },
  email: { icon: "mail", label: "Email" },
  task: { icon: "task_alt", label: "Task" },
};

/** "Today", "Yesterday", or "Oct 21". */
export function formatActivityDay(date: Date, now = new Date()) {
  const days = daysBetween(date, now);
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  return shortDate(date);
}
