/**
 * FLUTTER HANDOFF: CoachingPoint (+ CoachingKindTile, COACHING_KINDS)
 * Widget: StatelessWidget
 * Props: kind, title, detail? (one CoachingPoint), onPress? (opens the coaching drawer at this point)
 * Data: one entry of AccountDetail.coachingPoints, rendered as a row inside InsightCard ("Coaching Points")
 * Layout: 32×32 tinted kind tile (radius.sm, 18 icon), 12 gap, then a text column: title (17 bold, text.primary)
 *         over detail (15 regular, text.muted). Tile aligns to the top of the title. Text wraps under itself, never under the tile.
 * Kinds (COACHING_KINDS is the one map; the drawer uses it too):
 *   concern → flag,           color.brand.coral.light on an 18% color.brand.coral tint,   label "Concerns"
 *   growth  → work (briefcase), color.brand.teal.light on an 18% color.brand.teal tint,   label "Growth"
 *   people  → favorite (heart), color.brand.pink on an 18% color.brand.pink tint,          label "People"
 *   orders  → local_shipping,  color.neonindigo.light on an 18% color.neonindigo.base tint, label "Orders & service"
 *   promise → send,            color.text.secondary on color.dark.tertiary,                label "Promises"
 * Flutter equivalent: coaching_point_row.dart (CoachingKind enum + CoachingKindTile in coaching_kind.dart)
 * Tokens: color.brand.coral, color.brand.coral.light, color.brand.teal, color.brand.teal.light, color.brand.pink,
 *         color.neonindigo.base, color.neonindigo.light, color.dark.tertiary, color.text.primary, color.text.secondary,
 *         color.text.muted, radius.sm, spacing.3
 */

import Icon from "@/components/ui/Icon";
import type { CoachingPoint as CoachingPointData, CoachingPointKind } from "@/lib/types";

export const COACHING_KINDS: Record<CoachingPointKind, { icon: string; color: string; tileBackground: string; label: string }> = {
  concern: { icon: "flag", color: "var(--md-sys-color-brand-coral-light)", tileBackground: "color-mix(in srgb, var(--md-sys-color-brand-coral) 18%, transparent)", label: "Concerns" },
  growth: { icon: "work", color: "var(--md-sys-color-brand-teal-light)", tileBackground: "color-mix(in srgb, var(--md-sys-color-brand-teal) 18%, transparent)", label: "Growth" },
  people: { icon: "favorite", color: "var(--md-sys-color-brand-pink)", tileBackground: "color-mix(in srgb, var(--md-sys-color-brand-pink) 18%, transparent)", label: "People" },
  orders: { icon: "local_shipping", color: "var(--md-sys-color-neonindigo-light)", tileBackground: "color-mix(in srgb, var(--md-sys-color-neonindigo) 18%, transparent)", label: "Orders & service" },
  promise: { icon: "send", color: "var(--md-sys-color-text-secondary)", tileBackground: "var(--md-sys-color-dark-tertiary)", label: "Promises" },
};

/** The tinted square that marks a coaching point's kind. 32 on the Overview card, 36 in the drawer. */
export function CoachingKindTile({ kind, size = 32 }: { kind: CoachingPointKind; size?: 32 | 36 }) {
  const style = COACHING_KINDS[kind];
  return (
    <span
      role="img"
      aria-label={style.label}
      style={{
        width: size,
        height: size,
        flexShrink: 0,
        borderRadius: "var(--radius-sm)",
        background: style.tileBackground,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Icon name={style.icon} size={size === 36 ? 20 : 18} style={{ color: style.color }} />
    </span>
  );
}

export default function CoachingPoint({ kind, title, detail, onPress }: Pick<CoachingPointData, "kind" | "title" | "detail"> & { onPress?: () => void }) {
  const content = (
    <>
      <span style={{ marginTop: 1, display: "flex" }}>
        <CoachingKindTile kind={kind} />
      </span>
      <span style={{ minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
        <span style={{ fontSize: 17, fontWeight: 700, lineHeight: 1.3, color: "var(--md-sys-color-text-primary)" }}>{title}</span>
        {detail && <span style={{ fontSize: 15, lineHeight: 1.35, color: "var(--md-sys-color-text-muted)" }}>{detail}</span>}
      </span>
    </>
  );
  const rowStyle = { display: "flex", alignItems: "flex-start", gap: "var(--spacing-3)", textAlign: "left" } as const;

  if (!onPress) return <div style={rowStyle}>{content}</div>;
  return (
    <button type="button" onClick={onPress} className="w-full active:opacity-60 transition-opacity" style={rowStyle}>
      {content}
    </button>
  );
}
