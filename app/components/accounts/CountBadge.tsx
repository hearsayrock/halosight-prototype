"use client";

/**
 * FLUTTER HANDOFF: CountBadge
 * Widget: StatelessWidget (non-interactive pill)
 * Props: tone ("risk" | "tasks"), count (number?), label (screen-reader noun, e.g. "open risks")
 * State: none — purely presentational
 * Data: Account.riskCount / Account.taskCount (lib/types)
 * Flutter equivalent: account_count_badge.dart
 *
 * Icon + number pill. Renders nothing when count is 0 or undefined — there is no empty or grey state.
 *   - risk:  `warning` icon (14.5px), error tone
 *   - tasks: `check_box` icon (15px), indigo tone
 * 24px tall, full radius. 8px padding each side, 4px gap to the number, number is Barlow 600 14px in text.secondary.
 * Role "img" with an aria-label like "2 open risks".
 *
 * Tokens: color.semantic.error (bg 18%), color.semantic.error-light (icon),
 *         color.neonindigo.base (bg 20%), color.neonindigo.light (icon),
 *         color.text.secondary (number), spacing.1, spacing.2, spacing.6 (height), radius.full
 */

import Icon from "@/components/ui/Icon";

const TONE = {
  risk: {
    icon: "warning",
    iconSize: 14.5,
    bg: "color-mix(in srgb, var(--md-sys-color-error) 18%, transparent)",
    fg: "var(--md-sys-color-error-light)",
  },
  tasks: {
    icon: "check_box",
    iconSize: 15,
    bg: "color-mix(in srgb, var(--md-sys-color-neonindigo) 20%, transparent)",
    fg: "var(--md-sys-color-neonindigo-light)",
  },
} as const;

export type CountBadgeTone = keyof typeof TONE;

interface Props {
  tone: CountBadgeTone;
  count?: number;
  label: string;
}

export default function CountBadge({ tone, count, label }: Props) {
  if (!count || count <= 0) return null;
  const t = TONE[tone];
  return (
    <span
      role="img"
      aria-label={`${count} ${label}`}
      className="flex items-center flex-shrink-0"
      style={{
        height: "var(--spacing-6)",
        padding: "0 var(--spacing-2)",
        gap: "var(--spacing-1)",
        borderRadius: "var(--radius-full)",
        background: t.bg,
      }}
    >
      <Icon name={t.icon} size={t.iconSize} style={{ color: t.fg }} />
      <span style={{ fontSize: 14, fontWeight: 600, lineHeight: 1, color: "var(--md-sys-color-text-secondary)" }}>{count}</span>
    </span>
  );
}
