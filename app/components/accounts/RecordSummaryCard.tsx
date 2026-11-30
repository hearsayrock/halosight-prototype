"use client";

/**
 * FLUTTER HANDOFF: RecordSummaryCard (+ RECORD_KINDS, RecordEyebrow, growSegments, protectSegments)
 * Route: account Overview (under Coaching Points, as a Grow | Protect pair) and the interaction page (above Action Items)
 * Widget: StatefulWidget (current page) around a PageView with a dot indicator
 * Props: kind ("grow" = opportunities, "protect" = risks), records (already sorted), onOpenList(), onOpenItem(index)
 * State: page (0 = summary, 1…n = one record each). Swipe to change pages; dots are tappable too.
 * Data: AccountOpportunity[] / AccountRisk[] from lib/mock-data/accountRecords.ts (OpportunityRepository / RiskRepository)
 * Pages:
 *   Summary  → eyebrow · RecordGauge (124) with the headline inside, 24 bold (20 past five characters, e.g. "Medium", "+$140K") (Grow: "+$96K" in text.primary; Protect: top severity in
 *              its color, "High") · caption under the gauge ("3 opportunities" / "3 risks", 15 text.secondary). Tap = list drawer.
 *   Record   → eyebrow · title (17 bold, 2 lines max) · value (26 bold: Grow "+$60K" brand.teal.light; Protect "High · Immediate"
 *              in the severity color) · clock row ("Closes in 13 days" / "Identified Oct 25", 14 text.muted). Tap = that record's drawer.
 * Dots: 6px, color.text.disabled; the current one is an 18×6 pill in color.text.secondary.
 * Card: color.dark.primary, 1px alpha.white-10 stroke, radius.md, 16 padding, fixed 172 tall so pages don't jump.
 * Eyebrow: 18 icon in the kind color + label (14, 600, 0.14em tracking, uppercase, text.muted).
 * Flutter equivalent: record_summary_card.dart (RecordKind enum in record_kind.dart)
 * Tokens: color.dark.primary, color.alpha.white-10, color.text.primary, color.text.secondary, color.text.muted, color.text.disabled,
 *         color.brand.teal.light, color.brand.coral.light, color.warning.light, color.dark.tertiary, radius.md, radius.full, spacing.2/3/4
 */

import { useRef, useState, type CSSProperties } from "react";
import Icon from "@/components/ui/Icon";
import RecordGauge, { type GaugeSegment } from "@/components/accounts/RecordGauge";
import type { AccountOpportunity, AccountRisk } from "@/lib/types";
import {
  formatCloses, formatSignedMoney, SEVERITY_FILL, SEVERITY_LABEL, SEVERITY_TEXT, shortDate, topSeverity, totalAmount, URGENCY_LABEL,
} from "@/lib/recordFormat";

export type RecordKind = "grow" | "protect";

export const RECORD_KINDS: Record<RecordKind, { label: string; icon: string; color: string; noun: string; plural: string }> = {
  grow: { label: "Grow", icon: "work", color: "var(--md-sys-color-brand-teal-light)", noun: "opportunity", plural: "opportunities" },
  protect: { label: "Protect", icon: "flag", color: "var(--md-sys-color-brand-coral-light)", noun: "risk", plural: "risks" },
};

/** Grow: one segment per opportunity, sized by amount, the largest brightest. */
export function growSegments(opps: AccountOpportunity[]): GaugeSegment[] {
  const shades = [100, 55, 35, 25];
  return opps.map((o, i) => ({
    weight: o.amount,
    color: `color-mix(in srgb, var(--md-sys-color-brand-teal-light) ${shades[Math.min(i, shades.length - 1)]}%, var(--md-sys-color-dark-tertiary))`,
  }));
}

/** Protect: one equal segment per risk, colored by severity. */
export function protectSegments(risks: AccountRisk[]): GaugeSegment[] {
  return risks.map((r) => ({ weight: 1, color: SEVERITY_FILL[r.severity] }));
}

export function countLabel(kind: RecordKind, n: number) {
  const k = RECORD_KINDS[kind];
  return n === 0 ? `No ${k.plural}` : `${n} ${n === 1 ? k.noun : k.plural}`;
}

/** Headline inside the gauge. */
export function gaugeHeadline(kind: RecordKind, records: AccountOpportunity[] | AccountRisk[]) {
  if (kind === "grow") {
    const total = totalAmount(records as AccountOpportunity[]);
    return { text: total > 0 ? formatSignedMoney(total) : "$0", color: "var(--md-sys-color-text-primary)" };
  }
  const top = topSeverity(records as AccountRisk[]);
  return top
    ? { text: SEVERITY_LABEL[top], color: SEVERITY_TEXT[top] }
    : { text: "None", color: "var(--md-sys-color-text-secondary)" };
}

export function RecordEyebrow({ kind, size = 14 }: { kind: RecordKind; size?: number }) {
  const k = RECORD_KINDS[kind];
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "var(--spacing-2)" }}>
      <Icon name={k.icon} size={size + 4} style={{ color: k.color }} />
      <span style={{ fontSize: size, fontWeight: 600, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--md-sys-color-text-muted)" }}>
        {k.label}
      </span>
    </div>
  );
}

type Props =
  | { kind: "grow"; records: AccountOpportunity[]; onOpenList: () => void; onOpenItem: (index: number) => void }
  | { kind: "protect"; records: AccountRisk[]; onOpenList: () => void; onOpenItem: (index: number) => void };

const MAX_RECORD_PAGES = 3;

export default function RecordSummaryCard(props: Props) {
  const { kind, onOpenList, onOpenItem } = props;
  const [page, setPage] = useState(0);
  const scroller = useRef<HTMLDivElement>(null);
  const shown = props.records.slice(0, MAX_RECORD_PAGES);
  const pageCount = shown.length + 1;
  const headline = gaugeHeadline(kind, props.records);
  const segments = kind === "grow" ? growSegments(props.records) : protectSegments(props.records);

  function goTo(index: number) {
    const el = scroller.current;
    if (el) el.scrollTo({ left: index * el.clientWidth, behavior: "smooth" });
  }

  return (
    <div
      style={{
        flex: 1,
        minWidth: 0,
        height: 172,
        position: "relative",
        background: "var(--md-sys-color-dark-primary)",
        border: "1px solid var(--md-sys-color-alpha-white-10)",
        borderRadius: "var(--radius-md)",
        overflow: "hidden",
      }}
    >
      <div
        ref={scroller}
        onScroll={(e) => {
          const el = e.currentTarget;
          setPage(Math.round(el.scrollLeft / el.clientWidth));
        }}
        style={{ display: "flex", height: "100%", overflowX: "auto", scrollSnapType: "x mandatory", scrollbarWidth: "none" }}
      >
        <button type="button" onClick={onOpenList} className="active:opacity-70 transition-opacity" style={pageStyle}>
          <RecordEyebrow kind={kind} />
          <div style={{ marginTop: "var(--spacing-3)", display: "flex", flexDirection: "column", alignItems: "center", alignSelf: "stretch" }}>
            <RecordGauge segments={segments} width={124}>
              <span style={{ fontSize: headline.text.length > 5 ? 20 : 24, fontWeight: 700, lineHeight: 1, color: headline.color }}>{headline.text}</span>
            </RecordGauge>
            <span style={{ marginTop: 6, fontSize: 14, color: "var(--md-sys-color-text-secondary)" }}>{countLabel(kind, props.records.length)}</span>
          </div>
        </button>

        {kind === "grow"
          ? (shown as AccountOpportunity[]).map((o, i) => (
              <RecordPage key={o.id} kind={kind} title={o.title} onPress={() => onOpenItem(i)}
                value={formatSignedMoney(o.amount)} valueColor={RECORD_KINDS.grow.color} meta={formatCloses(o.closeDate)} />
            ))
          : (shown as AccountRisk[]).map((r, i) => (
              <RecordPage key={r.id} kind={kind} title={r.title} onPress={() => onOpenItem(i)}
                value={`${SEVERITY_LABEL[r.severity]} · ${URGENCY_LABEL[r.urgency]}`} valueColor={SEVERITY_TEXT[r.severity]}
                meta={`Identified ${shortDate(r.identifiedDate)}`} />
            ))}
      </div>

      {pageCount > 1 && (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 10, display: "flex", justifyContent: "center", gap: 4 }}>
          {Array.from({ length: pageCount }, (_, i) => (
            <button
              key={i}
              type="button"
              aria-label={i === 0 ? "Summary" : `${RECORD_KINDS[kind].noun} ${i}`}
              aria-current={i === page}
              onClick={() => goTo(i)}
              style={{ padding: "4px 2px", display: "flex" }}
            >
              <span
                style={{
                  width: i === page ? 18 : 6,
                  height: 6,
                  borderRadius: "var(--radius-full)",
                  background: i === page ? "var(--md-sys-color-text-secondary)" : "var(--md-sys-color-text-disabled)",
                  transition: "width 200ms ease",
                }}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

const pageStyle: CSSProperties = {
  flex: "0 0 100%",
  minWidth: 0,
  overflow: "hidden",
  scrollSnapAlign: "start",
  display: "flex",
  flexDirection: "column",
  alignItems: "flex-start",
  padding: "var(--spacing-4) var(--spacing-4) 28px",
  textAlign: "left",
};

function RecordPage({ kind, title, value, valueColor, meta, onPress }: {
  kind: RecordKind; title: string; value: string; valueColor: string; meta: string; onPress: () => void;
}) {
  return (
    <button type="button" onClick={onPress} className="active:opacity-70 transition-opacity" style={pageStyle}>
      <RecordEyebrow kind={kind} />
      <span
        style={{
          marginTop: "var(--spacing-2)",
          fontSize: 17,
          fontWeight: 700,
          lineHeight: 1.25,
          color: "var(--md-sys-color-text-primary)",
          display: "-webkit-box",
          WebkitLineClamp: 2,
          WebkitBoxOrient: "vertical",
          overflow: "hidden",
        }}
      >
        {title}
      </span>
      <span style={{ marginTop: "auto", fontSize: value.length > 12 ? 20 : 26, fontWeight: 700, lineHeight: 1.15, color: valueColor, whiteSpace: "nowrap" }}>{value}</span>
      <span style={{ marginTop: 4, display: "flex", alignItems: "center", gap: 4, fontSize: 14, color: "var(--md-sys-color-text-muted)", whiteSpace: "nowrap" }}>
        <Icon name="schedule" size={16} />
        {meta}
      </span>
    </button>
  );
}
