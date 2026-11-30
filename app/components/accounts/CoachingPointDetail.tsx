"use client";

/**
 * FLUTTER HANDOFF: CoachingPointDetail (+ CoachingRelatedEntry)
 * Widget: StatefulWidget (Related expander open/closed, helpful / not-helpful feedback)
 * Props: point (CoachingPoint), related (CoachingRelatedEntry[], already resolved by CoachingDrawer), onAskAi?
 * Data: one AccountDetail.coachingPoints entry, its related records resolved against the account's action items and activity
 * Layout, top to bottom:
 *   - Header: 36×36 CoachingKindTile, 12 gap, then the kind label (14 bold, the kind's color) over the title (19 bold, text.primary)
 *   - Body: 16/1.5 text.secondary, full width (not indented under the tile), 12 below the header
 *   - Footer, 16 below: overlapping 28px related bubbles (dark.tertiary fill, 2px dark.primary ring, -8 overlap) + "Related" (16 semibold, text.muted)
 *     and a chevron that flips when open; on the right: ask-AI sparkle (neonindigo), thumbs up, thumbs down (text.muted, 44 tap targets)
 *   - Related list (when open): one row per record, 44 tall: 20 icon, label (16, text.primary, one line), meta (14, text.muted;
 *     "Overdue" in color.brand.coral.light semibold), chevron only when the row goes somewhere
 * Feedback: thumbs up and down are exclusive; active up = neonindigo filled, active down = brand.coral filled.
 * Flutter equivalent: coaching_point_detail.dart
 * Tokens: color.dark.primary, color.dark.tertiary, color.text.primary, color.text.secondary, color.text.muted,
 *         color.neonindigo.base, color.brand.coral, color.brand.coral.light, radius.full, spacing.2/3/4
 */

import { useState, type ReactNode } from "react";
import Icon from "@/components/ui/Icon";
import ThumbsDownIcon, { ThumbsUpIcon } from "@/components/ui/ThumbsDownIcon";
import { COACHING_KINDS, CoachingKindTile } from "@/components/accounts/CoachingPoint";
import type { CoachingPoint } from "@/lib/types";

/** A related record, ready to draw: the drawer turns ids into labels, meta and taps. */
export interface CoachingRelatedEntry {
  key: string;
  /** Glyph for the bubble and the list row. */
  icon: ReactNode;
  label: string;
  meta?: string;
  /** Overdue action items: meta turns coral. */
  metaTone?: "default" | "alert";
  onPress?: () => void;
}

export default function CoachingPointDetail({
  point, related, onAskAi,
}: {
  point: CoachingPoint;
  related: CoachingRelatedEntry[];
  onAskAi?: () => void;
}) {
  const [relatedOpen, setRelatedOpen] = useState(false);
  const [feedback, setFeedback] = useState<"up" | "down" | null>(null);
  const kind = COACHING_KINDS[point.kind];

  return (
    <article>
      <header style={{ display: "flex", alignItems: "flex-start", gap: "var(--spacing-3)" }}>
        <CoachingKindTile kind={point.kind} size={36} />
        <div style={{ minWidth: 0 }}>
          <p style={{ fontSize: 14, fontWeight: 700, lineHeight: 1.2, letterSpacing: "0.01em", color: kind.color }}>{kind.label}</p>
          <h3 style={{ marginTop: 4, fontSize: 19, fontWeight: 700, lineHeight: 1.25, color: "var(--md-sys-color-text-primary)" }}>{point.title}</h3>
        </div>
      </header>

      {point.body && (
        <p style={{ marginTop: "var(--spacing-3)", fontSize: 16, lineHeight: 1.5, color: "var(--md-sys-color-text-secondary)" }}>{point.body}</p>
      )}

      <div style={{ marginTop: "var(--spacing-3)", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "var(--spacing-2)" }}>
        {related.length > 0 ? (
          <button
            type="button"
            aria-expanded={relatedOpen}
            onClick={() => setRelatedOpen((open) => !open)}
            className="active:opacity-60 transition-opacity"
            style={{ display: "flex", alignItems: "center", gap: "var(--spacing-2)", minHeight: 44 }}
          >
            <span style={{ display: "flex" }}>
              {related.map((entry, i) => (
                <span
                  key={entry.key}
                  style={{
                    width: 28,
                    height: 28,
                    marginLeft: i === 0 ? 0 : -8,
                    zIndex: related.length - i,
                    borderRadius: "var(--radius-full)",
                    background: "var(--md-sys-color-dark-tertiary)",
                    boxShadow: "0 0 0 2px var(--md-sys-color-dark-primary)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {entry.icon}
                </span>
              ))}
            </span>
            <span style={{ fontSize: 16, fontWeight: 600, color: "var(--md-sys-color-text-muted)" }}>Related</span>
            <Icon
              name="expand_more"
              size={20}
              style={{ color: "var(--md-sys-color-text-muted)", transform: relatedOpen ? "rotate(180deg)" : "none", transition: "transform 200ms ease" }}
            />
          </button>
        ) : <span />}

        <div style={{ display: "flex", alignItems: "center" }}>
          <button type="button" aria-label="Ask AI about this" onClick={onAskAi} style={footerButton}>
            <Icon name="auto_awesome" size={20} style={{ color: "var(--md-sys-color-neonindigo)" }} />
          </button>
          <button
            type="button"
            aria-label="Helpful"
            aria-pressed={feedback === "up"}
            onClick={() => setFeedback((f) => (f === "up" ? null : "up"))}
            style={{ ...footerButton, color: feedback === "up" ? "var(--md-sys-color-neonindigo)" : "var(--md-sys-color-text-muted)" }}
          >
            <ThumbsUpIcon size={18} filled={feedback === "up"} />
          </button>
          <button
            type="button"
            aria-label="Not helpful"
            aria-pressed={feedback === "down"}
            onClick={() => setFeedback((f) => (f === "down" ? null : "down"))}
            style={{ ...footerButton, color: feedback === "down" ? "var(--md-sys-color-brand-coral)" : "var(--md-sys-color-text-muted)" }}
          >
            <ThumbsDownIcon size={18} filled={feedback === "down"} />
          </button>
        </div>
      </div>

      {relatedOpen && (
        <ul style={{ marginTop: "var(--spacing-1)" }}>
          {related.map((entry) => {
            const row = (
              <>
                <span style={{ width: 24, display: "flex", justifyContent: "center", flexShrink: 0 }}>{entry.icon}</span>
                <span className="truncate" style={{ flex: 1, minWidth: 0, fontSize: 16, color: "var(--md-sys-color-text-primary)" }}>{entry.label}</span>
                {entry.meta && (
                  <span
                    style={{
                      flexShrink: 0,
                      fontSize: 14,
                      fontWeight: entry.metaTone === "alert" ? 600 : 400,
                      color: entry.metaTone === "alert" ? "var(--md-sys-color-brand-coral-light)" : "var(--md-sys-color-text-muted)",
                    }}
                  >
                    {entry.meta}
                  </span>
                )}
                {entry.onPress && <Icon name="chevron_right" size={18} style={{ color: "var(--md-sys-color-text-muted)", flexShrink: 0 }} />}
              </>
            );
            const rowStyle = { display: "flex", alignItems: "center", gap: "var(--spacing-3)", width: "100%", minHeight: 44, textAlign: "left" } as const;
            return (
              <li key={entry.key}>
                {entry.onPress ? (
                  <button type="button" onClick={entry.onPress} className="active:opacity-60 transition-opacity" style={rowStyle}>{row}</button>
                ) : (
                  <div style={rowStyle}>{row}</div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </article>
  );
}

const footerButton = {
  width: 44,
  height: 44,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  borderRadius: "var(--radius-full)",
} as const;
