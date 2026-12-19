import type { ReactNode } from "react";

export function Brand({ inverted = false }: { inverted?: boolean }) {
  const color = inverted ? "text-snow" : "text-forest";
  return (
    <span className="flex items-center gap-2.5">
      <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
        <g
          fill="none"
          stroke="currentColor"
          className={color}
          strokeWidth="1.6"
        >
          <ellipse cx="14" cy="15" rx="12" ry="10" />
          <ellipse cx="15" cy="14" rx="7.5" ry="6" />
          <ellipse
            cx="16"
            cy="13"
            rx="3"
            ry="2.4"
            className={inverted ? "text-[#f4c9b4]" : "text-rock"}
            stroke="currentColor"
          />
        </g>
      </svg>
      <span className={`font-serif text-lg font-semibold ${color}`}>
        Finding Your Way
      </span>
    </span>
  );
}

/**
 * Two-column lesson layout: instructions beside a large visual on desktop.
 * On mobile it stacks visual, then controls, then anything in `below`, so
 * controls stay next to the visual they change.
 */
export function LessonLayout({
  aside,
  control,
  afterControl,
  children,
  below,
}: {
  aside: ReactNode;
  /**
   * The lesson's main interactive control (a slider and its readout). On wide
   * screens it sits in the side column after `aside`; on small screens it moves
   * directly under the diagram so the two can be seen together.
   */
  control?: ReactNode;
  /** Side-column content that follows `control`. Only used with `control`. */
  afterControl?: ReactNode;
  children: ReactNode;
  below?: ReactNode;
}) {
  if (!control) {
    return (
      <div className="grid gap-8 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:gap-x-12">
        <div className="order-2 space-y-5 lg:order-none lg:col-start-1 lg:row-span-2 lg:row-start-1">
          {aside}
        </div>
        <div className="order-1 min-w-0 lg:order-none lg:col-start-2 lg:row-start-1">
          {children}
        </div>
        {below && (
          <div className="order-3 min-w-0 lg:order-none lg:col-start-2 lg:row-start-2">
            {below}
          </div>
        )}
      </div>
    );
  }

  // Small screens: one flex column where the side column's wrapper is
  // `display: contents`, so its parts can be reordered around the diagram:
  // diagram, control, aside, afterControl, below. Wide screens: the usual grid.
  return (
    <div className="flex flex-col gap-8 lg:grid lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:gap-x-12">
      <div className="contents lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:block lg:space-y-5">
        <div className="order-3 space-y-5">{aside}</div>
        <div className="order-2 -mt-3 space-y-5 lg:mt-0">{control}</div>
        {afterControl && (
          <div className="order-4 space-y-5">{afterControl}</div>
        )}
      </div>
      <div className="order-1 min-w-0 lg:col-start-2 lg:row-start-1">
        {children}
      </div>
      {below && (
        <div className="order-5 min-w-0 lg:col-start-2 lg:row-start-2">
          {below}
        </div>
      )}
    </div>
  );
}

export function Lead({ children }: { children: ReactNode }) {
  return (
    <p className="max-w-prose text-lg leading-relaxed text-ink">{children}</p>
  );
}

export function TryThis({ children }: { children: ReactNode }) {
  return (
    <p className="border-l-4 border-rock pl-3 text-base leading-relaxed text-ink">
      <span className="font-semibold text-rock">Try it: </span>
      {children}
    </p>
  );
}

export type FeedbackTone = "correct" | "incorrect" | "info";

/**
 * Explanatory feedback. The live region always exists so screen readers
 * announce new content when it changes; tone is shown with a word, not just colour.
 */
export function Feedback({
  tone,
  title,
  children,
}: {
  tone: FeedbackTone | null;
  title?: string;
  children?: ReactNode;
}) {
  const styles: Record<FeedbackTone, string> = {
    correct: "border-forest bg-sage-pale",
    incorrect: "border-rock bg-rock-pale",
    info: "border-line bg-paper-deep",
  };
  const symbol: Record<FeedbackTone, string> = {
    correct: "✓",
    incorrect: "↺",
    info: "i",
  };
  return (
    <div role="status" aria-live="polite" aria-atomic="true">
      {tone && (
        <div className={`fade-in rounded-sm border-l-4 p-4 ${styles[tone]}`}>
          {title && (
            <p className="flex items-center gap-2 font-semibold text-ink">
              <span aria-hidden="true" className="font-mono">
                {symbol[tone]}
              </span>
              {title}
            </p>
          )}
          <div className="mt-1 space-y-2 leading-relaxed text-ink">
            {children}
          </div>
        </div>
      )}
    </div>
  );
}

/** A selectable answer or option, shown as a large touch-friendly button. */
export function ChoiceButton({
  selected,
  onClick,
  children,
  describedBy,
}: {
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
  describedBy?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-describedby={describedBy}
      onClick={onClick}
      className={`flex min-h-12 w-full items-center gap-3 rounded-sm border-2 px-4 py-2 text-left transition-colors ${
        selected
          ? "border-forest bg-forest text-paper"
          : "border-line bg-paper hover:border-forest-soft"
      }`}
    >
      {children}
    </button>
  );
}

export function Caption({ children }: { children: ReactNode }) {
  return (
    <p className="mt-2 text-sm leading-relaxed text-ink-soft">{children}</p>
  );
}

export const formatFeet = (ft: number) =>
  `${Math.round(ft).toLocaleString("en-US")} ft`;
