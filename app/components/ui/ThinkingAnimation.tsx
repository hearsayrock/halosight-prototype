/**
 * FLUTTER HANDOFF: ThinkingAnimation
 * Widget: StatefulWidget with one repeating AnimationController (2s) driving three dots
 * Props: size ("sm" | "md" | "lg"), label (screen-reader text)
 * State: none (animation only)
 * Flutter equivalent: thinking_animation.dart (Row of three circles, each reading the controller 1/12 of a loop after the last)
 *
 * Shown while the AI is working on an answer (chat, AI review). For any other wait use LoadingAnimation.
 * Three dots in a row bounce one after another.
 *   - Each dot, in shares of its own size: up 1.82 (stretched 1.41 tall) → lands squashed (0.69 tall) → up 1.61 (1.42 tall)
 *     → rests. Four moves of 1/3s, then 2/3s of rest. Width never changes
 *   - Each dot starts 1/6s after the one to its left
 *   - Easing per move: @keyframes halo-bounce in globals.css. In Flutter use the same four curves as Cubic(...) in a TweenSequence
 *   - Colour is currentColor. Set it to neonindigo
 *   - Reduced motion: no animation; three dots in a row
 * Sizes (dot): sm 4 · md 5 (chat) · lg 8 (full screen). The box leaves room for the full bounce, so
 * nothing around it moves.
 *
 * Tokens: inherits currentColor; radius.full
 */

const SIZES = { sm: 4, md: 5, lg: 8 } as const;

/** In shares of the dot: space between dots, and room for the tallest bounce. */
const GAP = 1.11;
const HEIGHT = 3.02;

const DELAYS = ["0s", "0.167s", "0.333s"];

export type ThinkingAnimationSize = keyof typeof SIZES;

export default function ThinkingAnimation({
  size = "sm", label = "Thinking",
}: {
  size?: ThinkingAnimationSize;
  /** Screen-reader text. */
  label?: string;
}) {
  const dot = SIZES[size];

  return (
    <span
      role="status"
      aria-label={label}
      className="inline-flex items-end flex-shrink-0"
      style={{ gap: dot * GAP, height: dot * HEIGHT, color: "inherit" }}
    >
      {DELAYS.map((delay) => (
        <span
          key={delay}
          aria-hidden
          className="halo-bounce-dot flex-shrink-0"
          style={{
            width: dot,
            height: dot,
            borderRadius: "var(--radius-full)",
            background: "currentColor",
            ["--halo-delay" as string]: delay,
          }}
        />
      ))}
    </span>
  );
}
