"use client";

/**
 * FLUTTER HANDOFF: Drawer (+ DrawerBackdrop, DrawerPanel, DrawerHandle, DrawerHeader)
 * Widget: showModalBottomSheet (StatefulWidget content inside a DraggableScrollableSheet / Container)
 * Props: open, onClose (backdrop tap), onExitComplete, maxHeight ("88%"), keyboardAware, flexColumn (pinned footer), children
 * State: none — the caller owns open/closed
 * Data: none
 * Flutter equivalent: halosight_drawer.dart (a themed wrapper around showModalBottomSheet)
 *
 * The one bottom drawer. Every sheet in the app uses this chrome so they look and move the same:
 *   - Portals into #phone-overlay-root (above page transitions)
 *   - Scrim behind: color.alpha.scrim, fades in 200ms, tap to close
 *   - Panel: color.dark.primary fill, radius.xl on the top corners, slides up on a spring (stiffness 380, damping 38)
 *   - 40×4 handle (color.dark.tertiary), 12px from the top
 *   - maxHeight default 88% of the phone, scrolls when taller; keyboardAware lifts it by --keyboard-inset
 *   - Content padding is the caller's job; DrawerBody gives the standard 16px sides / 12px top / 32px bottom
 *
 * Four patterns cover every sheet in the app (DELIVERY-2228 surveyed 19 of them):
 *   1. Titled   — DrawerTitle: heading or small caps label, optional icon (kept in its own color, e.g. Grow teal,
 *                 Protect coral), optional actions, round close button. Account details, Grow/Protect, record views.
 *   2. Form     — DrawerHeader: Cancel | title | ✓ above a hairline. Edit item, Add item.
 *   3. Actions  — DrawerActions: one primary (full width), primary + secondary side by side, and/or a destructive text
 *                 action under them. Primary is filled indigo; destructive is always red text.
 *   4. Plain    — no title row, or just a caps label: pickers (visit date), choice lists (feedback). Tall sheets such as
 *                 chat pass maxHeight (e.g. "94%"). Chat has no title: its own icon row (history | new chat, minimize).
 * Titles are Barlow (the app font), not the serif.
 *
 * Tokens: color.dark.primary, color.dark.secondary, color.dark.tertiary, color.alpha.scrim, color.alpha.white-10,
 *         color.text.primary, color.text.secondary, color.text.muted, color.neonindigo.base, color.error-light,
 *         radius.xl, radius.full, spacing.1–8
 */

import { useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import Icon from "@/components/ui/Icon";
import IconButton from "@/components/ui/IconButton";
import Button from "@/components/ui/Button";

const noopSubscribe = () => () => {};

/** #phone-overlay-root, or null on the server and during hydration (so server and first client render agree). */
export function useOverlayRoot(): Element | null {
  return useSyncExternalStore(
    noopSubscribe,
    () => document.getElementById("phone-overlay-root"),
    () => null,
  );
}

export function DrawerBackdrop({ onClick, zIndex }: { onClick?: () => void; zIndex?: number }) {
  return (
    <motion.div
      className="absolute inset-0"
      style={{ background: "var(--md-sys-color-alpha-scrim)", zIndex }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClick}
    />
  );
}

export function DrawerHandle() {
  return (
    <div className="flex justify-center flex-shrink-0" style={{ paddingTop: "var(--spacing-3)", paddingBottom: "var(--spacing-1)" }}>
      <div style={{ width: 40, height: 4, borderRadius: "var(--radius-full)", background: "var(--md-sys-color-dark-tertiary)" }} />
    </div>
  );
}

export function DrawerPanel({
  children, maxHeight = "88%", keyboardAware = false, zIndex, flexColumn = false, style,
}: {
  children: ReactNode;
  maxHeight?: string;
  /** Lift the panel above the on-screen keyboard (--keyboard-inset). */
  keyboardAware?: boolean;
  zIndex?: number;
  /** Panel is a flex column (header + a scrolling list) instead of one scrolling block. */
  flexColumn?: boolean;
  style?: CSSProperties;
}) {
  return (
    <motion.div
      className="absolute left-0 right-0"
      style={{
        bottom: keyboardAware ? "var(--keyboard-inset, 0px)" : 0,
        transition: keyboardAware ? "bottom 0.28s cubic-bezier(0.32, 0.72, 0, 1)" : undefined,
        zIndex,
        background: "var(--md-sys-color-dark-primary)",
        borderRadius: "var(--radius-xl) var(--radius-xl) 0 0",
        maxHeight,
        ...(flexColumn ? { display: "flex", flexDirection: "column" } : { overflowY: "auto" }),
        ...style,
      }}
      initial={{ y: "100%" }}
      animate={{ y: 0 }}
      exit={{ y: "100%" }}
      transition={{ type: "spring", stiffness: 380, damping: 38 }}
    >
      <DrawerHandle />
      {children}
    </motion.div>
  );
}

/** Standard content padding for a drawer: 16px sides, 12px top, 32px bottom. */
export function DrawerBody({ children, style, className }: { children: ReactNode; style?: CSSProperties; className?: string }) {
  return (
    <div className={className} style={{ padding: "var(--spacing-3) var(--spacing-4) var(--spacing-8)", ...style }}>
      {children}
    </div>
  );
}

/** Cancel | title | action — for edit-style drawers. */
export function DrawerHeader({
  title, onCancel, onConfirm, confirmLabel = "Save",
}: {
  title: string;
  onCancel: () => void;
  onConfirm: () => void;
  confirmLabel?: string;
}) {
  return (
    <div
      className="flex items-center justify-between"
      style={{ padding: "var(--spacing-2) var(--spacing-4) var(--spacing-3)", borderBottom: "1px solid var(--md-sys-color-alpha-white-10)" }}
    >
      <button
        onClick={onCancel}
        className="active:opacity-60 transition-opacity"
        style={{ minWidth: 64, minHeight: 44, textAlign: "left", fontSize: 16, fontWeight: 600, color: "var(--md-sys-color-text-muted)" }}
      >
        Cancel
      </button>
      <span style={{ fontSize: 18, fontWeight: 700, color: "var(--md-sys-color-text-primary)" }}>
        {title}
      </span>
      <button
        onClick={onConfirm}
        aria-label={confirmLabel}
        className="active:opacity-60 transition-opacity flex items-center justify-end"
        style={{ minWidth: 64, minHeight: 44, color: "var(--md-sys-color-neonindigo)" }}
      >
        <Icon name="check" size={26} />
      </button>
    </div>
  );
}

/**
 * Title row for a titled drawer: a heading (20/700) or a small caps label (14/600, 0.14em, text.muted), an optional
 * leading icon in its own color, optional actions (e.g. an edit pencil), and the round close button (IconButton filled 32).
 * Sits inside the caller's body padding.
 */
export function DrawerTitle({
  title, label = false, icon, iconColor = "var(--md-sys-color-text-muted)", actions, onClose,
}: {
  title: string;
  /** Small caps label instead of a heading ("GROW", "VISIT DATE"). */
  label?: boolean;
  icon?: string;
  iconColor?: string;
  actions?: ReactNode;
  onClose?: () => void;
}) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "var(--spacing-2)", minHeight: 44 }}>
      {icon && <Icon name={icon} size={label ? 18 : 22} style={{ color: iconColor }} />}
      <span
        style={label
          ? { flex: 1, minWidth: 0, fontSize: 14, fontWeight: 600, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--md-sys-color-text-muted)" }
          : { flex: 1, minWidth: 0, fontSize: 20, fontWeight: 700, lineHeight: 1.25, color: "var(--md-sys-color-text-primary)" }}
      >
        {title}
      </span>
      {actions}
      {onClose && <IconButton icon="close" label="Close" size={32} variant="filled" iconColor="var(--md-sys-color-text-secondary)" onClick={onClose} />}
    </div>
  );
}

export interface DrawerAction {
  label: string;
  onPress: () => void;
  icon?: ReactNode;
  disabled?: boolean;
  loading?: boolean;
}

/**
 * The drawer's actions. One primary: a full-width filled indigo button. Primary + secondary: side by side, secondary
 * outlined indigo on the left. Destructive: red text (color.error-light, 16/600) centered under them, never a button that
 * looks like the safe choice.
 */
export function DrawerActions({ primary, secondary, destructive }: { primary?: DrawerAction; secondary?: DrawerAction; destructive?: DrawerAction }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "var(--spacing-2)" }}>
      {(primary || secondary) && (
        <div style={{ display: "flex", gap: "var(--spacing-3)", alignSelf: "stretch" }}>
          {secondary && (
            <div style={{ flex: 1, minWidth: 0 }}>
              <Button variant="outlined" tone="indigo" fullWidth icon={secondary.icon} disabled={secondary.disabled} loading={secondary.loading} onClick={secondary.onPress}>
                {secondary.label}
              </Button>
            </div>
          )}
          {primary && (
            <div style={{ flex: 1, minWidth: 0 }}>
              <Button fill="indigo" fullWidth icon={primary.icon} disabled={primary.disabled} loading={primary.loading} onClick={primary.onPress}>
                {primary.label}
              </Button>
            </div>
          )}
        </div>
      )}
      {destructive && (
        <button
          type="button"
          onClick={destructive.onPress}
          disabled={destructive.disabled}
          className="active:opacity-60 transition-opacity"
          style={{ minHeight: 44, fontSize: 16, fontWeight: 600, color: "var(--md-sys-color-error-light)" }}
        >
          {destructive.label}
        </button>
      )}
    </div>
  );
}

export default function Drawer({
  open, onClose, onExitComplete, children, maxHeight, keyboardAware, zIndex, flexColumn,
}: {
  open: boolean;
  /** Called when the scrim is tapped. The caller flips `open`. */
  onClose: () => void;
  onExitComplete?: () => void;
  children: ReactNode;
  maxHeight?: string;
  keyboardAware?: boolean;
  zIndex?: number;
  /** Panel is a flex column, so the caller can pin a footer under its own scrolling area. */
  flexColumn?: boolean;
}) {
  const overlayRoot = useOverlayRoot();
  if (!overlayRoot) return null;

  return createPortal(
    <AnimatePresence onExitComplete={onExitComplete}>
      {open && (
        <div className="absolute inset-0" style={{ pointerEvents: "auto", zIndex }}>
          <DrawerBackdrop onClick={onClose} />
          <DrawerPanel maxHeight={maxHeight} keyboardAware={keyboardAware} flexColumn={flexColumn}>{children}</DrawerPanel>
        </div>
      )}
    </AnimatePresence>,
    overlayRoot
  );
}
