"use client";

/**
 * FLUTTER HANDOFF: OpportunityDetail, RiskDetail (+ StageProgress, RiskFieldSelect, RecordSection)
 * Used in: RecordDrawer's record view (one opportunity or risk at a time; the drawer owns Previous / Next)
 * Widget: StatelessWidget each; StageProgress and RiskFieldSelect are StatefulWidgets (menu open)
 * Props: the record, its resolved evidence and action items, onChange(patch) for live fields, onStub(label) for actions not built yet,
 *        onOpenActivity(id), onCompleteActionItem(id) + pendingActionItemId (the account's completion flow), onResolve / onDismiss (risks)
 * Live in this pass: stage (opportunity), severity and urgency (risk), Mark resolved, This isn't a risk. Both pickers use the shared
 *   Menu ("check" variant). Changes flow back to the account's records, so the gauges and cards update too.
 * Stubbed (toast "Coming soon"): the edit pencil, "Add $ at risk".
 *
 * Opportunity, top to bottom:
 *   title (28 bold) + edit pencil · amount (36 bold, brand.teal.light) with "Close Dec 1" (calendar icon, 16 600 text.secondary) ·
 *   description (16/1.5 text.secondary) · StageProgress · ACTIVITY (RecordActivity: days to close, close-date flag) · ACTION ITEMS
 * Risk, top to bottom:
 *   title + pencil · "$85K at risk" or "Add $ at risk" (26 bold, brand.coral.light) with "Identified Oct 25" (flag icon) · description ·
 *   Severity | Urgency selects · ACTIVITY (days open, ends at Today) · ACTION ITEMS · "Mark resolved" (Button filled teal) ·
 *   "This isn't a risk" (text, text.secondary)
 * StageProgress: six 5px bars (done: neonindigo mixed 55% into dark.tertiary, current: neonindigo.light, ahead: dark.tertiary), then the
 *   stage name (16 bold) and "Stage 5 of 6 ⌄" (14 text.muted) which opens the stage menu.
 * RiskFieldSelect: label (13 text.muted) over a 8px dot + value (17 600, severity color) and a chevron. color.dark.secondary fill,
 *   alpha.white-10 stroke, radius.md.
 * RecordSection header: label (14, 600, 0.12em, uppercase, brand.teal.light) with a 14 text.muted note on the right.
 * Flutter equivalent: opportunity_detail.dart, risk_detail.dart, stage_progress.dart, risk_field_select.dart
 * Tokens: color.text.primary/secondary/muted, color.brand.teal.light, color.brand.coral.light, color.warning.light, color.neonindigo.base,
 *         color.neonindigo.light, color.dark.secondary, color.dark.tertiary, color.alpha.white-10, radius.md, radius.full, spacing.2–8
 */

import { useState, type ReactNode } from "react";
import Icon from "@/components/ui/Icon";
import Button from "@/components/ui/Button";
import Menu from "@/components/ui/Menu";
import MenuPopover from "@/components/ui/MenuPopover";
import ActionItemList from "@/components/accounts/ActionItemList";
import RecordActivity, { type ResolvedEvidence } from "@/components/accounts/RecordActivity";
import type { AccountOpportunity, AccountRisk, ActionItem, OpportunityStage, RiskSeverity, RiskUrgency } from "@/lib/types";
import {
  daysBetween, formatMoney, formatSignedMoney, OPPORTUNITY_STAGES, SEVERITY_LABEL, SEVERITY_ORDER, SEVERITY_TEXT, shortDate,
  stageIndex, URGENCY_LABEL, URGENCY_ORDER, URGENCY_TEXT,
} from "@/lib/recordFormat";

interface Shared {
  accountId: string;
  evidence: ResolvedEvidence[];
  actionItems: ActionItem[];
  pendingActionItemId?: string | null;
  onCompleteActionItem?: (id: string) => void;
  onOpenActivity?: (activityId: string) => void;
  onStub: (what: string) => void;
}

// ── Pieces ────────────────────────────────────────────────────────────────────

export function RecordSection({ label, note, children }: { label: string; note?: string; children: ReactNode }) {
  return (
    <section style={{ marginTop: "var(--spacing-8)" }}>
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: "var(--spacing-3)" }}>
        <span style={{ fontSize: 14, fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--md-sys-color-brand-teal-light)" }}>{label}</span>
        {note && <span style={{ fontSize: 14, color: "var(--md-sys-color-text-muted)" }}>{note}</span>}
      </div>
      {children}
    </section>
  );
}

function TitleRow({ title, onEdit }: { title: string; onEdit: () => void }) {
  return (
    <div style={{ display: "flex", alignItems: "flex-start", gap: "var(--spacing-3)" }}>
      <h2 style={{ flex: 1, minWidth: 0, fontSize: 28, fontWeight: 700, lineHeight: 1.2, color: "var(--md-sys-color-text-primary)" }}>{title}</h2>
      <button type="button" aria-label="Edit" onClick={onEdit} className="active:opacity-60 transition-opacity"
        style={{ width: 44, height: 44, marginTop: -6, marginRight: -10, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <Icon name="edit" size={22} style={{ color: "var(--md-sys-color-text-muted)" }} />
      </button>
    </div>
  );
}

function ValueRow({ value, valueColor, valueSize, onValuePress, icon, meta }: {
  value: string; valueColor: string; valueSize: number; onValuePress?: () => void; icon: string; meta: string;
}) {
  const valueStyle = { fontSize: valueSize, fontWeight: 700, lineHeight: 1.1, color: valueColor };
  return (
    <div style={{ marginTop: "var(--spacing-2)", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "var(--spacing-3)" }}>
      {onValuePress
        ? <button type="button" onClick={onValuePress} className="active:opacity-60 transition-opacity" style={valueStyle}>{value}</button>
        : <span style={valueStyle}>{value}</span>}
      <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 16, fontWeight: 600, color: "var(--md-sys-color-text-secondary)", whiteSpace: "nowrap" }}>
        <Icon name={icon} size={20} />
        {meta}
      </span>
    </div>
  );
}

function Description({ text }: { text: string }) {
  return <p style={{ marginTop: "var(--spacing-4)", fontSize: 16, lineHeight: 1.5, color: "var(--md-sys-color-text-secondary)" }}>{text}</p>;
}

function ActionItemsSection({ accountId, actionItems, pendingActionItemId, onCompleteActionItem }: Pick<Shared, "accountId" | "actionItems" | "pendingActionItemId" | "onCompleteActionItem">) {
  const open = actionItems.filter((a) => a.status === "open");
  return (
    <RecordSection label="Action items" note={`${open.length} open`}>
      {open.length > 0 ? (
        <ActionItemList
          className=""
          entries={open.map((item) => ({ item, accountId }))}
          pendingId={pendingActionItemId ?? null}
          onComplete={onCompleteActionItem}
          collapsedCount={3}
        />
      ) : (
        <p style={{ fontSize: 15, color: "var(--md-sys-color-text-muted)" }}>Nothing open. New action items from visits land here.</p>
      )}
    </RecordSection>
  );
}

export function StageProgress({ stage, onChange }: { stage: OpportunityStage; onChange: (stage: OpportunityStage) => void }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const current = stageIndex(stage);
  return (
    <div style={{ marginTop: "var(--spacing-6)" }}>
      <div style={{ display: "flex", gap: 4 }}>
        {OPPORTUNITY_STAGES.map((s, i) => (
          <span
            key={s.id}
            style={{
              flex: 1, height: 5, borderRadius: "var(--radius-full)",
              background: i < current
                ? "color-mix(in srgb, var(--md-sys-color-neonindigo) 55%, var(--md-sys-color-dark-tertiary))"
                : i === current ? "var(--md-sys-color-neonindigo-light)" : "var(--md-sys-color-dark-tertiary)",
              transition: "background 200ms ease",
            }}
          />
        ))}
      </div>
      <div style={{ marginTop: "var(--spacing-2)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontSize: 16, fontWeight: 700, color: "var(--md-sys-color-text-primary)" }}>{OPPORTUNITY_STAGES[current]?.label}</span>
        <div style={{ position: "relative" }}>
          <button type="button" aria-haspopup="menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)} className="active:opacity-60 transition-opacity"
            style={{ display: "flex", alignItems: "center", gap: 2, minHeight: 36, fontSize: 14, color: "var(--md-sys-color-text-muted)" }}>
            Stage {current + 1} of {OPPORTUNITY_STAGES.length}
            <Icon name="expand_more" size={18} />
          </button>
          <MenuPopover open={menuOpen} onClose={() => setMenuOpen(false)} placement="top-right">
            <Menu
              variant="check"
              minWidth={240}
              items={OPPORTUNITY_STAGES.map((s) => ({
                id: s.id, label: s.label, selected: s.id === stage,
                onSelect: () => { setMenuOpen(false); onChange(s.id); },
              }))}
            />
          </MenuPopover>
        </div>
      </div>
    </div>
  );
}

export function RiskFieldSelect<T extends string>({ label, value, options, labels, colors, onChange, align = "left" }: {
  label: string; value: T; options: T[]; labels: Record<T, string>; colors: Record<T, string>; onChange: (v: T) => void; align?: "left" | "right";
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <div style={{ position: "relative", flex: 1, minWidth: 0 }}>
      <button type="button" aria-haspopup="menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)} className="w-full active:opacity-70 transition-opacity"
        style={{
          display: "flex", alignItems: "center", gap: "var(--spacing-2)", textAlign: "left",
          padding: "10px var(--spacing-3) 10px var(--spacing-4)", borderRadius: "var(--radius-md)",
          background: "var(--md-sys-color-dark-secondary)", border: "1px solid var(--md-sys-color-alpha-white-10)",
        }}>
        <span style={{ flex: 1, minWidth: 0 }}>
          <span style={{ display: "block", fontSize: 13, color: "var(--md-sys-color-text-muted)" }}>{label}</span>
          <span style={{ display: "flex", alignItems: "center", gap: "var(--spacing-2)", fontSize: 17, fontWeight: 600, color: colors[value] }}>
            <span style={{ width: 8, height: 8, borderRadius: "var(--radius-full)", background: colors[value], flexShrink: 0 }} />
            {labels[value]}
          </span>
        </span>
        <Icon name="expand_more" size={20} style={{ color: "var(--md-sys-color-text-muted)" }} />
      </button>
      <MenuPopover open={menuOpen} onClose={() => setMenuOpen(false)} placement={align === "right" ? "top-right" : "below-left"}>
        <Menu
          variant="check"
          minWidth={180}
          items={options.map((o) => ({ id: o, label: labels[o], selected: o === value, onSelect: () => { setMenuOpen(false); onChange(o); } }))}
        />
      </MenuPopover>
    </div>
  );
}

// ── Opportunity ───────────────────────────────────────────────────────────────

export function OpportunityDetail({ opportunity: o, onChange, ...shared }: Shared & {
  opportunity: AccountOpportunity;
  onChange: (patch: Partial<AccountOpportunity>) => void;
}) {
  const now = new Date();
  const daysToClose = Math.max(0, daysBetween(now, o.closeDate));
  const countNote = `${daysToClose} ${daysToClose === 1 ? "day" : "days"} to close`;
  return (
    <>
      <TitleRow title={o.title} onEdit={() => shared.onStub("Editing opportunities")} />
      <ValueRow value={formatSignedMoney(o.amount)} valueColor="var(--md-sys-color-brand-teal-light)" valueSize={36} icon="event" meta={`Close ${shortDate(o.closeDate)}`} />
      <Description text={o.description} />
      <StageProgress stage={o.stage} onChange={(stage) => onChange({ stage })} />
      <RecordSection label="Activity" note={countNote}>
        <RecordActivity
          tone="grow"
          count={daysToClose}
          countLabel={daysToClose === 1 ? "day to close" : "days to close"}
          start={o.openedDate}
          end={o.closeDate}
          startLabel={`Opened ${shortDate(o.openedDate)}`}
          endLabel={`Close ${shortDate(o.closeDate)}`}
          showFlag
          evidence={shared.evidence}
          onOpenActivity={shared.onOpenActivity}
        />
      </RecordSection>
      <ActionItemsSection {...shared} />
    </>
  );
}

// ── Risk ──────────────────────────────────────────────────────────────────────

export function RiskDetail({ risk: r, onChange, onResolve, onDismiss, ...shared }: Shared & {
  risk: AccountRisk;
  onChange: (patch: Partial<AccountRisk>) => void;
  onResolve: () => void;
  onDismiss: () => void;
}) {
  const daysOpen = Math.max(0, daysBetween(r.identifiedDate, new Date()));
  const openNote = `${daysOpen} ${daysOpen === 1 ? "day" : "days"} open`;
  return (
    <>
      <TitleRow title={r.title} onEdit={() => shared.onStub("Editing risks")} />
      <ValueRow
        value={r.amountAtRisk ? `${formatMoney(r.amountAtRisk)} at risk` : "Add $ at risk"}
        valueColor="var(--md-sys-color-brand-coral-light)"
        valueSize={26}
        onValuePress={r.amountAtRisk ? undefined : () => shared.onStub("Adding $ at risk")}
        icon="flag"
        meta={`Identified ${shortDate(r.identifiedDate)}`}
      />
      <Description text={r.description} />
      <div style={{ marginTop: "var(--spacing-5)", display: "flex", gap: "var(--spacing-3)" }}>
        <RiskFieldSelect<RiskSeverity> label="Severity" value={r.severity} options={SEVERITY_ORDER} labels={SEVERITY_LABEL} colors={SEVERITY_TEXT}
          onChange={(severity) => onChange({ severity })} />
        <RiskFieldSelect<RiskUrgency> label="Urgency" value={r.urgency} options={URGENCY_ORDER} labels={URGENCY_LABEL} colors={URGENCY_TEXT}
          onChange={(urgency) => onChange({ urgency })} align="right" />
      </div>
      <RecordSection label="Activity" note={openNote}>
        <RecordActivity
          tone="protect"
          count={daysOpen}
          countLabel={daysOpen === 1 ? "day open" : "days open"}
          start={r.identifiedDate}
          end={new Date()}
          startLabel={`Identified ${shortDate(r.identifiedDate)}`}
          endLabel={openNote}
          evidence={shared.evidence}
          onOpenActivity={shared.onOpenActivity}
        />
      </RecordSection>
      <ActionItemsSection {...shared} />
      <div style={{ marginTop: "var(--spacing-8)", display: "flex", flexDirection: "column", alignItems: "center", gap: "var(--spacing-2)" }}>
        <Button fill="teal" size="lg" fullWidth icon={<Icon name="check" size={20} />} onClick={onResolve}>Mark resolved</Button>
        <button type="button" onClick={onDismiss} className="active:opacity-60 transition-opacity"
          style={{ minHeight: 44, fontSize: 16, fontWeight: 600, color: "var(--md-sys-color-text-secondary)" }}>
          This isn&rsquo;t a risk
        </button>
      </div>
    </>
  );
}
