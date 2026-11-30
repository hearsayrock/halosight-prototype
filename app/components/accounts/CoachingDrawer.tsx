"use client";

/**
 * FLUTTER HANDOFF: CoachingDrawer
 * Route: opened from the "Coaching Points" InsightCard on /relationships/[id] (Overview tab)
 * Widget: StatefulWidget inside the shared Drawer (showModalBottomSheet)
 * Props: open, onClose, points (CoachingPoint[]), actionItems, activities (the account's records, used to resolve related ids),
 *        focusIndex (the point tapped on the card; the sheet opens scrolled to it), onOpenActionItem(id), onOpenActivity(id), onAskAi(point)
 * State: none of its own; each CoachingPointDetail keeps its Related expander and feedback
 * Data: AccountDetail.coachingPoints. Related records are resolved here (a use case in Flutter):
 *   risk        → flag icon (brand.coral.light), its label, meta = value
 *   action-item → task_alt icon (text.muted), the item's title, meta = "Overdue" (alert) / "Due Nov 21" / "No due date" / "Done"; opens the action item drawer
 *   contact     → initials (12 bold, text.secondary), the name, meta = role; no destination yet
 *   activity    → event / call / mail icon (brand.teal.light), the activity title, meta = "Aug 29"; opens the activity page
 *   Ids that don't resolve are dropped rather than drawn empty.
 * Layout: "COACHING POINTS" eyebrow (12, 0.12em tracking, text.disabled as on the card), then one CoachingPointDetail per point,
 *         24 above and below each, separated by alpha.white-10 hairlines. 20 side padding.
 * Flutter equivalent: coaching_drawer.dart
 * Tokens: color.alpha.white-10, color.text.disabled, color.text.muted, color.text.secondary, color.brand.coral.light,
 *         color.brand.teal.light, spacing.5, spacing.6, spacing.8
 */

import { useEffect, useRef } from "react";
import Drawer from "@/components/ui/Drawer";
import Icon from "@/components/ui/Icon";
import CoachingPointDetail, { type CoachingRelatedEntry } from "@/components/accounts/CoachingPointDetail";
import type { ActionItem, ActivityItem, CoachingPoint, CoachingRelated } from "@/lib/types";

const ACTIVITY_ICON: Record<ActivityItem["type"], string> = { visit: "event", call: "call", email: "mail", task: "task_alt" };

function startOfDay(date: Date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function shortDate(date: Date) {
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "").join("");
}

function resolveRelated(
  related: CoachingRelated[],
  actionItems: ActionItem[],
  activities: ActivityItem[],
  onOpenActionItem?: (id: string) => void,
  onOpenActivity?: (id: string) => void,
): CoachingRelatedEntry[] {
  const today = startOfDay(new Date());
  return related.flatMap((rel, i): CoachingRelatedEntry[] => {
    const key = `${rel.type}-${i}`;
    switch (rel.type) {
      case "risk":
        return [{ key, icon: <Icon name="flag" size={16} style={{ color: "var(--md-sys-color-brand-coral-light)" }} />, label: rel.label, meta: rel.meta }];
      case "contact":
        return [{
          key,
          icon: <span style={{ fontSize: 12, fontWeight: 700, color: "var(--md-sys-color-text-secondary)" }}>{initials(rel.name)}</span>,
          label: rel.name,
          meta: rel.role,
        }];
      case "action-item": {
        const item = actionItems.find((a) => a.id === rel.actionItemId);
        if (!item) return [];
        const overdue = item.status === "open" && item.dueDate !== null && startOfDay(item.dueDate) < today;
        const meta = item.status === "done" ? "Done" : overdue ? "Overdue" : item.dueDate ? `Due ${shortDate(item.dueDate)}` : "No due date";
        return [{
          key,
          icon: <Icon name="task_alt" size={16} style={{ color: "var(--md-sys-color-text-muted)" }} />,
          label: item.title,
          meta,
          metaTone: overdue ? "alert" : "default",
          onPress: onOpenActionItem ? () => onOpenActionItem(item.id) : undefined,
        }];
      }
      case "activity": {
        const activity = activities.find((a) => a.id === rel.activityId);
        if (!activity) return [];
        return [{
          key,
          icon: <Icon name={ACTIVITY_ICON[activity.type]} size={16} style={{ color: "var(--md-sys-color-brand-teal-light)" }} />,
          label: activity.title,
          meta: shortDate(activity.date),
          onPress: onOpenActivity ? () => onOpenActivity(activity.id) : undefined,
        }];
      }
    }
  });
}

export default function CoachingDrawer({
  open, onClose, points, actionItems, activities, focusIndex = 0, onOpenActionItem, onOpenActivity, onAskAi,
}: {
  open: boolean;
  onClose: () => void;
  points: CoachingPoint[];
  actionItems: ActionItem[];
  activities: ActivityItem[];
  focusIndex?: number;
  onOpenActionItem?: (actionItemId: string) => void;
  onOpenActivity?: (activityId: string) => void;
  onAskAi?: (point: CoachingPoint) => void;
}) {
  const pointRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Open at the point that was tapped: scroll the sheet (its nearest scrolling ancestor), not the page behind it.
  useEffect(() => {
    if (!open || focusIndex === 0) return;
    const frame = requestAnimationFrame(() => {
      const target = pointRefs.current[focusIndex];
      let scroller = target?.parentElement ?? null;
      while (scroller && getComputedStyle(scroller).overflowY !== "auto") scroller = scroller.parentElement;
      if (target && scroller) {
        scroller.scrollTop += target.getBoundingClientRect().top - scroller.getBoundingClientRect().top - 8;
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [open, focusIndex]);

  return (
    <Drawer open={open} onClose={onClose}>
      <div style={{ padding: "var(--spacing-3) var(--spacing-5) var(--spacing-8)" }}>
        <p style={{ fontSize: 12, fontWeight: 500, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--md-sys-color-text-disabled)" }}>
          Coaching Points
        </p>
        {points.map((point, i) => (
          <div
            key={`${point.kind}-${point.title}`}
            ref={(el) => { pointRefs.current[i] = el; }}
            style={{
              paddingTop: i === 0 ? "var(--spacing-4)" : "var(--spacing-6)",
              paddingBottom: "var(--spacing-6)",
              borderBottom: i < points.length - 1 ? "1px solid var(--md-sys-color-alpha-white-10)" : "none",
            }}
          >
            <CoachingPointDetail
              point={point}
              related={resolveRelated(point.related ?? [], actionItems, activities, onOpenActionItem, onOpenActivity)}
              onAskAi={onAskAi ? () => onAskAi(point) : undefined}
            />
          </div>
        ))}
      </div>
    </Drawer>
  );
}
