"use client";

/**
 * FLUTTER HANDOFF: RecordDrawer (+ RecordListRow)
 * Route: opened from RecordSummaryCard (Grow / Protect) on the account Overview and the interaction page
 * Widget: StatefulWidget inside the shared Drawer (showModalBottomSheet, flex column so the footer stays pinned)
 * Props: kind, open, onClose, initialIndex (null = list, n = open straight on that record), opportunities / risks (sorted, the
 *        same order as the card), activities + actionItems (the account's, to resolve evidence and linked items), accountId,
 *        onUpdateOpportunity(id, patch), onUpdateRisk(id, patch), onRemoveRisk(id, "resolved" | "not-a-risk"), onOpenActivity(id),
 *        pendingActionItemId + onCompleteActionItem (the screen's completion flow)
 * State: view (null = list, n = record index). The caller remounts it (key) each time it opens.
 * List view: RecordEyebrow + close · RecordGauge (220) with the headline (40 bold; 32 past five characters) and count (15 text.muted) inside · one RecordListRow
 *   per record · "+ Add an opportunity / a risk" (neonindigo, stubbed).
 * Record view: "‹ All opportunities / risks" + close · OpportunityDetail or RiskDetail · pinned footer: "⌃ Previous" · "1 of 3" ·
 *   "Next ⌄" (neonindigo; text.disabled at the ends). Moving between records scrolls back to the top.
 * Removing a risk (Mark resolved / This isn't a risk) returns to the list; the screen shows an undo toast.
 * RecordListRow: 1px alpha.white-10 stroke, radius.lg, 20 padding: title (18 bold, wraps) over a clock + meta row (14 text.muted);
 *   value on the right (17 bold: Grow "+$60K" brand.teal.light; Protect severity label in its color) and a chevron.
 * Flutter equivalent: record_drawer.dart, record_list_row.dart
 * Tokens: color.dark.primary, color.alpha.white-10, color.text.primary, color.text.secondary, color.text.muted, color.text.disabled,
 *         color.neonindigo.base, color.brand.teal.light, radius.lg, spacing.2–8
 */

import { useRef, useState } from "react";
import Drawer from "@/components/ui/Drawer";
import Icon from "@/components/ui/Icon";
import { useToast } from "@/lib/context/ToastContext";
import RecordGauge from "@/components/accounts/RecordGauge";
import { OpportunityDetail, RiskDetail } from "@/components/accounts/RecordDetail";
import type { ResolvedEvidence } from "@/components/accounts/RecordActivity";
import {
  countLabel, gaugeHeadline, growSegments, protectSegments, RECORD_KINDS, RecordEyebrow, type RecordKind,
} from "@/components/accounts/RecordSummaryCard";
import type { AccountOpportunity, AccountRisk, ActionItem, ActivityItem, RecordEvidence } from "@/lib/types";
import { formatCloses, formatSignedMoney, SEVERITY_LABEL, SEVERITY_TEXT, shortDate } from "@/lib/recordFormat";

export type RiskRemoval = "resolved" | "not-a-risk";

function resolveEvidence(evidence: RecordEvidence[], activities: ActivityItem[]): ResolvedEvidence[] {
  return evidence.flatMap((e) => {
    const activity = activities.find((a) => a.id === e.activityId);
    return activity ? [{ activity, quote: e.quote, speaker: e.speaker }] : [];
  });
}

export default function RecordDrawer({
  kind, open, onClose, initialIndex = null, opportunities = [], risks = [], activities, actionItems, accountId,
  onUpdateOpportunity, onUpdateRisk, onRemoveRisk, onOpenActivity, pendingActionItemId, onCompleteActionItem,
}: {
  kind: RecordKind;
  open: boolean;
  onClose: () => void;
  initialIndex?: number | null;
  opportunities?: AccountOpportunity[];
  risks?: AccountRisk[];
  activities: ActivityItem[];
  actionItems: ActionItem[];
  accountId: string;
  onUpdateOpportunity?: (id: string, patch: Partial<AccountOpportunity>) => void;
  onUpdateRisk?: (id: string, patch: Partial<AccountRisk>) => void;
  onRemoveRisk?: (id: string, reason: RiskRemoval) => void;
  onOpenActivity?: (activityId: string) => void;
  pendingActionItemId?: string | null;
  onCompleteActionItem?: (id: string) => void;
}) {
  const [view, setView] = useState<number | null>(initialIndex);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { show } = useToast();
  const k = RECORD_KINDS[kind];
  const records: (AccountOpportunity | AccountRisk)[] = kind === "grow" ? opportunities : risks;
  const index = view !== null && view < records.length ? view : null;

  function goTo(next: number | null) {
    setView(next);
    scrollRef.current?.scrollTo({ top: 0 });
  }

  const stub = (what: string) => show({ title: `${what} is coming soon` });

  const headline = gaugeHeadline(kind, kind === "grow" ? opportunities : risks);
  const segments = kind === "grow" ? growSegments(opportunities) : protectSegments(risks);

  function sharedFor(record: AccountOpportunity | AccountRisk) {
    return {
      accountId,
      evidence: resolveEvidence(record.evidence, activities),
      actionItems: record.actionItemIds.flatMap((id) => actionItems.filter((a) => a.id === id)),
      pendingActionItemId,
      onCompleteActionItem,
      onOpenActivity,
      onStub: stub,
    };
  }

  return (
    <Drawer open={open} onClose={onClose} maxHeight="92%" flexColumn>
      <div ref={scrollRef} style={{ flex: 1, minHeight: 0, overflowY: "auto" }}>
        {index === null ? (
          <div style={{ padding: "var(--spacing-3) var(--spacing-5) var(--spacing-6)" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <RecordEyebrow kind={kind} size={15} />
              <CloseButton onClose={onClose} />
            </div>
            <div style={{ display: "flex", justifyContent: "center", marginTop: "var(--spacing-2)" }}>
              <RecordGauge segments={segments} width={220}>
                <span style={{ fontSize: headline.text.length > 5 ? 32 : 40, fontWeight: 700, lineHeight: 1, color: headline.color }}>{headline.text}</span>
                <span style={{ marginTop: 2, fontSize: 15, color: "var(--md-sys-color-text-muted)" }}>{countLabel(kind, records.length)}</span>
              </RecordGauge>
            </div>
            <div style={{ marginTop: "var(--spacing-5)", display: "flex", flexDirection: "column", gap: "var(--spacing-3)" }}>
              {kind === "grow"
                ? opportunities.map((o, i) => (
                    <RecordListRow key={o.id} title={o.title} meta={formatCloses(o.closeDate)} value={formatSignedMoney(o.amount)}
                      valueColor={k.color} onPress={() => goTo(i)} />
                  ))
                : risks.map((r, i) => (
                    <RecordListRow key={r.id} title={r.title} meta={`Identified ${shortDate(r.identifiedDate)}`} value={SEVERITY_LABEL[r.severity]}
                      valueColor={SEVERITY_TEXT[r.severity]} onPress={() => goTo(i)} />
                  ))}
            </div>
            <div style={{ display: "flex", justifyContent: "center", marginTop: "var(--spacing-4)" }}>
              <button type="button" onClick={() => stub(kind === "grow" ? "Adding opportunities" : "Adding risks")} className="active:opacity-60 transition-opacity"
                style={{ display: "flex", alignItems: "center", gap: "var(--spacing-2)", minHeight: 44, fontSize: 17, fontWeight: 600, color: "var(--md-sys-color-neonindigo)" }}>
                <Icon name="add" size={22} />
                {kind === "grow" ? "Add an opportunity" : "Add a risk"}
              </button>
            </div>
          </div>
        ) : (
          <div style={{ padding: "var(--spacing-2) var(--spacing-5) var(--spacing-8)" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "var(--spacing-3)" }}>
              <button type="button" onClick={() => goTo(null)} className="active:opacity-60 transition-opacity"
                style={{ display: "flex", alignItems: "center", gap: 2, minHeight: 44, marginLeft: -6, fontSize: 16, color: "var(--md-sys-color-text-secondary)" }}>
                <Icon name="chevron_left" size={22} />
                All {k.plural}
              </button>
              <CloseButton onClose={onClose} />
            </div>
            {kind === "grow" ? (
              <OpportunityDetail
                key={opportunities[index].id}
                opportunity={opportunities[index]}
                onChange={(patch) => onUpdateOpportunity?.(opportunities[index].id, patch)}
                {...sharedFor(opportunities[index])}
              />
            ) : (
              <RiskDetail
                key={risks[index].id}
                risk={risks[index]}
                onChange={(patch) => onUpdateRisk?.(risks[index].id, patch)}
                onResolve={() => { onRemoveRisk?.(risks[index].id, "resolved"); goTo(null); }}
                onDismiss={() => { onRemoveRisk?.(risks[index].id, "not-a-risk"); goTo(null); }}
                {...sharedFor(risks[index])}
              />
            )}
          </div>
        )}
      </div>

      {index !== null && (
        <div style={{ flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "var(--spacing-2) var(--spacing-4) var(--spacing-5)", background: "var(--md-sys-color-dark-primary)" }}>
          <PagerButton label="Previous" icon="expand_less" disabled={index === 0} onPress={() => goTo(index - 1)} />
          <span style={{ fontSize: 16, color: "var(--md-sys-color-text-muted)" }}>{index + 1} of {records.length}</span>
          <PagerButton label="Next" icon="expand_more" trailing disabled={index === records.length - 1} onPress={() => goTo(index + 1)} />
        </div>
      )}
    </Drawer>
  );
}

function CloseButton({ onClose }: { onClose: () => void }) {
  return (
    <button type="button" aria-label="Close" onClick={onClose} className="active:opacity-60 transition-opacity"
      style={{ width: 44, height: 44, marginRight: -10, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <Icon name="close" size={24} style={{ color: "var(--md-sys-color-text-secondary)" }} />
    </button>
  );
}

function PagerButton({ label, icon, trailing = false, disabled, onPress }: { label: string; icon: string; trailing?: boolean; disabled: boolean; onPress: () => void }) {
  const color = disabled ? "var(--md-sys-color-text-disabled)" : "var(--md-sys-color-neonindigo)";
  return (
    <button type="button" onClick={onPress} disabled={disabled} className="active:opacity-60 transition-opacity"
      style={{ display: "flex", alignItems: "center", gap: 4, minHeight: 44, minWidth: 96, justifyContent: trailing ? "flex-end" : "flex-start", fontSize: 17, fontWeight: 600, color }}>
      {!trailing && <Icon name={icon} size={22} />}
      {label}
      {trailing && <Icon name={icon} size={22} />}
    </button>
  );
}

export function RecordListRow({ title, meta, value, valueColor, onPress }: { title: string; meta: string; value: string; valueColor: string; onPress: () => void }) {
  return (
    <button type="button" onClick={onPress} className="w-full text-left active:opacity-70 transition-opacity"
      style={{ display: "flex", alignItems: "center", gap: "var(--spacing-3)", padding: "var(--spacing-5)", borderRadius: "var(--radius-lg)", border: "1px solid var(--md-sys-color-alpha-white-10)" }}>
      <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 6 }}>
        <span style={{ fontSize: 18, fontWeight: 700, lineHeight: 1.25, color: "var(--md-sys-color-text-primary)" }}>{title}</span>
        <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 14, color: "var(--md-sys-color-text-muted)" }}>
          <Icon name="schedule" size={16} />
          {meta}
        </span>
      </span>
      <span style={{ fontSize: 17, fontWeight: 700, color: valueColor, whiteSpace: "nowrap" }}>{value}</span>
      <Icon name="chevron_right" size={20} style={{ color: "var(--md-sys-color-text-muted)" }} />
    </button>
  );
}
