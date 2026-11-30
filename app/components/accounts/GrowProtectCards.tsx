"use client";

/**
 * FLUTTER HANDOFF: GrowProtectCards
 * Route: /relationships/[id] Overview (under Coaching Points) and /relationships/[id]/activity/[activityId] (above Action Items)
 * Widget: StatefulWidget (a ViewModel holding the account's opportunities and risks) → Row of two RecordSummaryCards + RecordDrawer
 * Props: accountId, activities + actionItems (the account's), activityId? (interaction page: only records backed by that visit),
 *        pendingActionItemId + onCompleteActionItem (the screen's completion flow), onOpenActivity(id)
 * State: opportunities, risks (seeded from the repository; stage / severity / urgency edits and removals live here),
 *        drawer: { kind, index | null, n, order } (n remounts the drawer so it opens fresh; order = record ids as sorted when it
 *        opened, so edits that re-sort the cards don't move records around inside an open drawer)
 * Data: getAccountOpportunities / getAccountRisks (lib/mock-data/accountRecords.ts). Sorted for display: opportunities by amount,
 *       risks by severity then urgency. Cards and drawer share that order, so card page 2 is drawer record 1.
 * Removing a risk shows a toast with Undo ("Risk resolved" / "Removed from risks").
 * Renders nothing when the account (or interaction) has no opportunities and no risks.
 * Layout: two equal cards, 12 apart.
 * Flutter equivalent: grow_protect_cards.dart + account_records_view_model.dart
 * Tokens: spacing.3 (gap); the rest live in RecordSummaryCard / RecordDrawer
 */

import { useState } from "react";
import RecordSummaryCard, { type RecordKind } from "@/components/accounts/RecordSummaryCard";
import RecordDrawer, { type RiskRemoval } from "@/components/accounts/RecordDrawer";
import { useToast } from "@/lib/context/ToastContext";
import { getAccountOpportunities, getAccountRisks } from "@/lib/mock-data/accountRecords";
import { sortOpportunities, sortRisks } from "@/lib/recordFormat";
import type { AccountOpportunity, AccountRisk, ActionItem, ActivityItem } from "@/lib/types";

export default function GrowProtectCards({
  accountId, activities, actionItems, activityId, pendingActionItemId, onCompleteActionItem, onOpenActivity,
}: {
  accountId: string;
  activities: ActivityItem[];
  actionItems: ActionItem[];
  activityId?: string;
  pendingActionItemId?: string | null;
  onCompleteActionItem?: (id: string) => void;
  onOpenActivity?: (activityId: string) => void;
}) {
  const [opportunities, setOpportunities] = useState<AccountOpportunity[]>(() => getAccountOpportunities(accountId));
  const [risks, setRisks] = useState<AccountRisk[]>(() => getAccountRisks(accountId));
  // The drawer keeps the order it opened with, so changing a risk's severity doesn't swap the record under the rep's thumb.
  const [drawer, setDrawer] = useState<{ kind: RecordKind; index: number | null; n: number; open: boolean; order: string[] }>({ kind: "grow", index: null, n: 0, open: false, order: [] });
  const { show } = useToast();

  const backedByVisit = (r: { evidence: { activityId: string }[] }) => !activityId || r.evidence.some((e) => e.activityId === activityId);
  const shownOpps = sortOpportunities(opportunities.filter(backedByVisit));
  const shownRisks = sortRisks(risks.filter(backedByVisit));

  const empty = shownOpps.length === 0 && shownRisks.length === 0;

  function openDrawer(kind: RecordKind, index: number | null) {
    const order = (kind === "grow" ? shownOpps : shownRisks).map((r) => r.id);
    setDrawer((d) => ({ kind, index, n: d.n + 1, open: true, order }));
  }

  function inDrawerOrder<T extends { id: string }>(records: T[]) {
    return drawer.order.flatMap((id) => records.filter((r) => r.id === id));
  }

  function removeRisk(id: string, reason: RiskRemoval) {
    const before = risks;
    setRisks((rs) => rs.filter((r) => r.id !== id));
    show({
      title: reason === "resolved" ? "Risk resolved" : "Removed from risks",
      tone: "success",
      action: { label: "Undo", onPress: () => setRisks(before) },
    });
  }

  return (
    <>
      {!empty && (
        <div style={{ display: "flex", gap: "var(--spacing-3)" }}>
          <RecordSummaryCard kind="grow" records={shownOpps} onOpenList={() => openDrawer("grow", null)} onOpenItem={(i) => openDrawer("grow", i)} />
          <RecordSummaryCard kind="protect" records={shownRisks} onOpenList={() => openDrawer("protect", null)} onOpenItem={(i) => openDrawer("protect", i)} />
        </div>
      )}
      <RecordDrawer
        key={drawer.n}
        kind={drawer.kind}
        open={drawer.open}
        onClose={() => setDrawer((d) => ({ ...d, open: false }))}
        initialIndex={drawer.index}
        opportunities={drawer.kind === "grow" ? inDrawerOrder(shownOpps) : []}
        risks={drawer.kind === "protect" ? inDrawerOrder(shownRisks) : []}
        activities={activities}
        actionItems={actionItems}
        accountId={accountId}
        onUpdateOpportunity={(id, patch) => setOpportunities((os) => os.map((o) => (o.id === id ? { ...o, ...patch } : o)))}
        onUpdateRisk={(id, patch) => setRisks((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)))}
        onRemoveRisk={removeRisk}
        onOpenActivity={onOpenActivity ? (aid) => { setDrawer((d) => ({ ...d, open: false })); onOpenActivity(aid); } : undefined}
        pendingActionItemId={pendingActionItemId}
        onCompleteActionItem={onCompleteActionItem}
      />
    </>
  );
}
