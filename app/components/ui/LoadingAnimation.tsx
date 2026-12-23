/**
 * FLUTTER HANDOFF: LoadingAnimation
 * Widget: StatefulWidget with one repeating AnimationController (3.6s) driving a CustomPainter
 * Props: size ("sm" | "md" | "lg"), label (screen-reader text)
 * State: none (animation only)
 * Flutter equivalent: loading_animation.dart
 *
 * The ring for any ordinary wait: a button saving, a list loading more, a note being prepared. When the AI is working on an
 * answer use ThinkingAnimation instead; for a whole screen or list use Skeleton.
 *   - A faint full ring sits behind a round-ended arc
 *   - The arc grows from 6% to 70% of the ring, then its tail catches up until it is 6% again: 1.8s, eased in and out
 *     (Cubic(0.45, 0, 0.55, 1) on each half). Over one cycle the tail goes 0 → 10% → 100% of the way round
 *   - The whole ring also turns once every 3.6s at a steady speed, so it never seems to stop. In Flutter that is one
 *     controller for the turn, with the arc running twice per loop
 *   - Colour is currentColor (the faint ring is the same colour at 16%). On its own set it to neonindigo; inside a button it
 *     takes the button's text colour
 *   - Reduced motion: no animation; a quarter arc on the faint ring
 * Sizes (ring · line): sm 18 · 1.75 (buttons, pills) · md 24 · 2 (lists) · lg 40 · 2.5 (full screen)
 *
 * Tokens: inherits currentColor
 */

const SIZES = {
  sm: { box: 18, line: 1.75 },
  md: { box: 24, line: 2 },
  lg: { box: 40, line: 2.5 },
} as const;

export type LoadingAnimationSize = keyof typeof SIZES;

export default function LoadingAnimation({
  size = "sm", label = "Loading",
}: {
  size?: LoadingAnimationSize;
  /** Screen-reader text. */
  label?: string;
}) {
  const { box, line } = SIZES[size];
  const ring = { cx: box / 2, cy: box / 2, r: (box - line) / 2, fill: "none", stroke: "currentColor", strokeWidth: line };

  return (
    <span role="status" aria-label={label} className="inline-flex flex-shrink-0" style={{ width: box, height: box }}>
      <svg aria-hidden className="halo-ring" width={box} height={box} viewBox={`0 0 ${box} ${box}`}>
        <circle {...ring} strokeOpacity={0.16} />
        <circle {...ring} className="halo-ring-arc" pathLength={100} strokeLinecap="round" />
      </svg>
    </span>
  );
}
