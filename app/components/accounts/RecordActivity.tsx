"use client";

/**
 * FLUTTER HANDOFF: RecordActivity (+ EvidenceCard)
 * Used in: OpportunityDetail and RiskDetail (inside RecordDrawer), under the "ACTIVITY" section header
 * Widget: StatefulWidget (selection)
 * Props: tone ("grow" | "protect"), count + countLabel ("28" "days to close" / "32" "days open"), start / end dates and their labels,
 *        showFlag (opportunities end on a close-date flag), evidence (RecordEvidence resolved to ActivityItems), onOpenActivity(id)
 * State: selection: null | "all" | index of one evidence item
 *   - Tap a dot → that dot grows (24, filled, with a halo), the card gets the selected look, and one EvidenceCard shows below.
 *     Tap the same dot again to clear.
 *   - Tap anywhere else on the card → every EvidenceCard shows below, newest first. Tap again to clear.
 *   - Selected card: 1px stroke in the tone color at 55%, fill tinted 6% with it, and a 3px halo at 15%.
 * Timeline: dots placed by date between start and end; the line is brand.teal.light up to Today and dark.tertiary after.
 *           A "Today" chip (12, 600, teal on a 16% teal tint) sits above today's position. Dots closer than 6% are nudged apart.
 * EvidenceCard row: activity icon (22, brand.teal.light), title (16, one line), "Oct 21 · Phone call" (13 text.muted), neonindigo
 *   chevron; under it the quote with a 3px bar (grow: color.success, protect: brand.coral.light), 16 italic text.primary, speaker in
 *   14 text.muted. The row opens the activity page.
 * Flutter equivalent: record_activity.dart, evidence_card.dart
 * Tokens: color.dark.primary, color.dark.secondary, color.dark.tertiary, color.alpha.white-10, color.brand.teal.light,
 *         color.brand.coral.light, color.success, color.neonindigo.base, color.text.primary, color.text.secondary, color.text.muted,
 *         radius.lg, radius.full, spacing.2–5
 */

import { useState } from "react";
import Icon from "@/components/ui/Icon";
import type { ActivityItem } from "@/lib/types";
import { ACTIVITY_KIND, formatActivityDay } from "@/lib/recordFormat";
import type { RecordKind } from "@/components/accounts/RecordSummaryCard";

export interface ResolvedEvidence {
  activity: ActivityItem;
  quote: string;
  speaker: string;
}

const TONE: Record<RecordKind, { color: string; quoteBar: string }> = {
  grow: { color: "var(--md-sys-color-brand-teal-light)", quoteBar: "var(--md-sys-color-success)" },
  protect: { color: "var(--md-sys-color-brand-coral-light)", quoteBar: "var(--md-sys-color-brand-coral-light)" },
};

const TEAL = "var(--md-sys-color-brand-teal-light)";

/** Days since 1970 for the local calendar day, so positions are whole days. */
function dayIndex(date: Date) {
  return Math.round(new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime() / 86_400_000);
}
const MIN_GAP = 6;

/** Percent positions along the track, nudged so close dates don't stack. */
function dotPositions(times: number[], start: number, end: number) {
  const span = Math.max(1, end - start);
  const raw = times.map((t, i) => ({ i, x: Math.min(100, Math.max(0, ((t - start) / span) * 100)) })).sort((a, b) => a.x - b.x);
  for (let k = 1; k < raw.length; k++) {
    if (raw[k].x - raw[k - 1].x < MIN_GAP) raw[k].x = raw[k - 1].x + MIN_GAP;
  }
  const overflow = raw.length ? raw[raw.length - 1].x - 100 : 0;
  if (overflow > 0) {
    // Pushed past the end: slide the crowded tail back, keeping the gap.
    for (let k = raw.length - 1; k >= 0; k--) {
      const limit = k === raw.length - 1 ? 100 : raw[k + 1].x - MIN_GAP;
      raw[k].x = Math.min(raw[k].x, limit);
    }
  }
  const out: number[] = [];
  raw.forEach(({ i, x }) => { out[i] = Math.max(0, x); });
  return out;
}

export default function RecordActivity({
  tone, count, countLabel, start, end, startLabel, endLabel, showFlag = false, evidence, onOpenActivity,
}: {
  tone: RecordKind;
  count: number;
  countLabel: string;
  start: Date;
  end: Date;
  startLabel: string;
  endLabel: string;
  showFlag?: boolean;
  evidence: ResolvedEvidence[];
  onOpenActivity?: (activityId: string) => void;
}) {
  const [selection, setSelection] = useState<null | "all" | number>(null);
  const [today] = useState(() => dayIndex(new Date()));
  const t = TONE[tone];
  // Positions use whole days, so the server render and the browser agree (and dots don't drift within a day).
  const startDay = dayIndex(start);
  const endDay = Math.max(dayIndex(end), startDay + 1);
  const todayX = Math.min(100, Math.max(0, ((today - startDay) / (endDay - startDay)) * 100));
  const xs = dotPositions(evidence.map((e) => dayIndex(e.activity.date)), startDay, endDay);
  const selected = selection !== null;
  const shown = selection === null ? [] : selection === "all"
    ? [...evidence].sort((a, b) => b.activity.date.getTime() - a.activity.date.getTime())
    : evidence[selection] ? [evidence[selection]] : [];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-3)" }}>
      <div
        role="button"
        tabIndex={0}
        aria-pressed={selection === "all"}
        onClick={() => setSelection((s) => (s === "all" ? null : "all"))}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setSelection((s) => (s === "all" ? null : "all")); } }}
        style={{
          padding: "var(--spacing-5) var(--spacing-5) var(--spacing-4)",
          borderRadius: "var(--radius-lg)",
          border: `1px solid ${selected ? `color-mix(in srgb, ${t.color} 55%, transparent)` : "var(--md-sys-color-alpha-white-10)"}`,
          background: selected ? `color-mix(in srgb, ${t.color} 6%, var(--md-sys-color-dark-base))` : "var(--md-sys-color-dark-base)",
          boxShadow: selected ? `0 0 0 3px color-mix(in srgb, ${t.color} 15%, transparent)` : "none",
          transition: "background 160ms ease, border-color 160ms ease, box-shadow 160ms ease",
          cursor: "pointer",
        }}
      >
        <div style={{ display: "flex", alignItems: "baseline", gap: "var(--spacing-2)" }}>
          <span style={{ fontSize: 40, fontWeight: 700, lineHeight: 1, color: "var(--md-sys-color-text-primary)" }}>{count}</span>
          <span style={{ fontSize: 17, color: "var(--md-sys-color-text-secondary)" }}>{countLabel}</span>
        </div>

        {/* Track */}
        <div style={{ position: "relative", height: 56, marginTop: "var(--spacing-1)", marginRight: showFlag ? 22 : 0 }}>
          <span
            style={{
              position: "absolute", top: 4, left: `${todayX}%`, transform: `translateX(${todayX > 85 ? "-100%" : "-50%"})`,
              padding: "1px 8px", borderRadius: "var(--radius-full)", fontSize: 12, fontWeight: 600, whiteSpace: "nowrap",
              color: TEAL, background: "color-mix(in srgb, var(--md-sys-color-brand-teal-light) 16%, transparent)",
            }}
          >
            Today
          </span>
          <div style={{ position: "absolute", left: 0, right: showFlag ? -22 : 0, top: 37, height: 3, borderRadius: 2, background: "var(--md-sys-color-dark-tertiary)" }} />
          <div style={{ position: "absolute", left: 0, width: `${todayX}%`, top: 37, height: 3, borderRadius: 2, background: TEAL }} />
          {showFlag && (
            <Icon name="flag" size={20} style={{ position: "absolute", right: -24, top: 27, color: "var(--md-sys-color-text-muted)" }} />
          )}
          {evidence.map((e, i) => {
            const isOn = selection === i;
            const size = isOn ? 24 : 15;
            return (
              <button
                key={`${e.activity.id}-${i}`}
                type="button"
                aria-label={`${e.activity.title}, ${formatActivityDay(e.activity.date)}`}
                aria-pressed={isOn}
                onClick={(ev) => { ev.stopPropagation(); setSelection((s) => (s === i ? null : i)); }}
                style={{
                  position: "absolute", left: `${xs[i]}%`, top: 38.5, width: 32, height: 32, transform: "translate(-50%, -50%)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}
              >
                <span
                  style={{
                    width: size, height: size, borderRadius: "var(--radius-full)",
                    border: isOn ? "none" : `2px solid ${TEAL}`,
                    background: isOn ? TEAL : "var(--md-sys-color-dark-base)",
                    boxShadow: isOn ? "0 0 0 6px color-mix(in srgb, var(--md-sys-color-brand-teal-light) 22%, transparent)" : "none",
                    transition: "width 160ms ease, height 160ms ease",
                  }}
                />
              </button>
            );
          })}
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, color: "var(--md-sys-color-text-muted)" }}>
          <span>{startLabel}</span>
          <span>{endLabel}</span>
        </div>
      </div>

      {shown.length > 0 && (
        <div style={{ borderRadius: "var(--radius-lg)", border: "1px solid var(--md-sys-color-alpha-white-10)", background: "var(--md-sys-color-dark-base)", overflow: "hidden" }}>
          {shown.map((e, i) => (
            <EvidenceCard key={`${e.activity.id}-${i}`} evidence={e} quoteBar={t.quoteBar} divider={i > 0} onPress={onOpenActivity ? () => onOpenActivity(e.activity.id) : undefined} />
          ))}
        </div>
      )}
    </div>
  );
}

export function EvidenceCard({ evidence, quoteBar, divider = false, onPress }: { evidence: ResolvedEvidence; quoteBar: string; divider?: boolean; onPress?: () => void }) {
  const { activity } = evidence;
  const kind = ACTIVITY_KIND[activity.type];
  return (
    <button
      type="button"
      onClick={onPress}
      disabled={!onPress}
      className="w-full text-left active:opacity-70 transition-opacity"
      style={{ display: "block", padding: "var(--spacing-4) var(--spacing-4) var(--spacing-5)", borderTop: divider ? "1px solid var(--md-sys-color-alpha-white-10)" : "none" }}
    >
      <span style={{ display: "flex", alignItems: "flex-start", gap: "var(--spacing-3)" }}>
        <Icon name={kind.icon} size={22} style={{ color: TEAL, marginTop: 2 }} />
        <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
          <span className="truncate" style={{ fontSize: 16, color: "var(--md-sys-color-text-primary)" }}>{activity.title}</span>
          <span style={{ fontSize: 13, color: "var(--md-sys-color-text-muted)" }}>{formatActivityDay(activity.date)} · {kind.label}</span>
        </span>
        {onPress && <Icon name="chevron_right" size={20} style={{ color: "var(--md-sys-color-neonindigo)", marginTop: 2 }} />}
      </span>
      <span style={{ display: "block", marginTop: "var(--spacing-3)", paddingLeft: "var(--spacing-4)", borderLeft: `3px solid ${quoteBar}` }}>
        <span style={{ display: "block", fontSize: 16, fontStyle: "italic", lineHeight: 1.45, color: "var(--md-sys-color-text-primary)" }}>
          &ldquo;{evidence.quote}&rdquo;
        </span>
        <span style={{ display: "block", marginTop: 6, fontSize: 14, color: "var(--md-sys-color-text-muted)" }}>{evidence.speaker}</span>
      </span>
    </button>
  );
}
