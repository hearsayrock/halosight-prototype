/**
 * FLUTTER HANDOFF: RecordGauge
 * Widget: StatelessWidget wrapping a CustomPaint (semicircle arc segments) with the value stacked in the middle
 * Props: segments ({ weight, color }[], drawn left → right), width (card 132 / drawer 220), children (the centered value + caption)
 * Data: built by RecordSummaryCard / RecordDrawer from the account's opportunities (weight = amount) or risks (weight = 1 each)
 * Drawing: 180° arc, butt caps, stroke = 13.5% of width, 2.5° gaps between segments. No segments → one color.dark.tertiary track.
 *          The children sit at the bottom center, over the open part of the arc.
 * Flutter equivalent: record_gauge.dart (GaugePainter extends CustomPainter)
 * Tokens: color.dark.tertiary (empty track); segment colors come from the caller
 */

import type { ReactNode } from "react";

export interface GaugeSegment {
  weight: number;
  color: string;
}

const GAP_DEG = 2.5;

function point(cx: number, cy: number, r: number, deg: number) {
  const rad = (deg * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy - r * Math.sin(rad) };
}

function arc(cx: number, cy: number, r: number, fromDeg: number, toDeg: number) {
  const a = point(cx, cy, r, fromDeg);
  const b = point(cx, cy, r, toDeg);
  return `M ${a.x.toFixed(2)} ${a.y.toFixed(2)} A ${r} ${r} 0 0 1 ${b.x.toFixed(2)} ${b.y.toFixed(2)}`;
}

export default function RecordGauge({ segments, width = 132, children }: { segments: GaugeSegment[]; width?: number; children?: ReactNode }) {
  const stroke = Math.round(width * 0.135);
  const r = (width - stroke) / 2;
  const cx = width / 2;
  const cy = width / 2;
  const height = width / 2;

  const drawn = segments.filter((s) => s.weight > 0);
  const total = drawn.reduce((sum, s) => sum + s.weight, 0);
  const usable = 180 - GAP_DEG * Math.max(0, drawn.length - 1);

  let cursor = 180;
  const paths = drawn.map((s, i) => {
    const sweep = (s.weight / total) * usable;
    const d = arc(cx, cy, r, cursor, cursor - sweep);
    cursor -= sweep + GAP_DEG;
    return <path key={i} d={d} fill="none" stroke={s.color} strokeWidth={stroke} />;
  });

  return (
    <div style={{ position: "relative", width, height, flexShrink: 0 }}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden style={{ display: "block", overflow: "visible" }}>
        {drawn.length === 0
          ? <path d={arc(cx, cy, r, 180, 0)} fill="none" stroke="var(--md-sys-color-dark-tertiary)" strokeWidth={stroke} />
          : paths}
      </svg>
      {children && (
        <div style={{ position: "absolute", left: stroke, right: stroke, bottom: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
          {children}
        </div>
      )}
    </div>
  );
}
