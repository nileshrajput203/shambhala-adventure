"use client";

import {
  FC,
  HTMLAttributes,
  memo,
  ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";

type FlipClockSize = "sm" | "md" | "lg" | "xl";
type FlipClockVariant =
  | "white"
  | "default"
  | "secondary"
  | "destructive"
  | "outline"
  | "muted";

function cx(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

const unitSizeClasses: Record<FlipClockSize, string> = {
  sm: "w-8 min-w-8 h-11 text-2xl sm:w-10 sm:min-w-10 sm:h-14 sm:text-3xl",
  md: "w-10 min-w-10 h-14 text-3xl sm:w-12 sm:min-w-12 sm:h-16 sm:text-4xl",
  lg: "w-14 min-w-14 h-20 text-5xl sm:w-[68px] sm:min-w-[68px] sm:h-24 sm:text-6xl",
  xl: "w-18 min-w-18 h-24 text-6xl sm:w-[88px] sm:min-w-[88px] sm:h-32 sm:text-8xl",
};

const unitVariantClasses: Record<FlipClockVariant, string> = {
  white:
    "bg-white text-[#0B0B0B] border border-white/80 shadow-[0_6px_18px_rgba(0,0,0,0.45)]",
  default:
    "bg-white text-[#0B0B0B] border border-white/80 shadow-[0_6px_18px_rgba(0,0,0,0.45)]",
  secondary: "bg-ivory text-charcoal border border-sand/40",
  destructive: "bg-orange text-charcoal",
  outline: "border border-white/35 bg-charcoal text-white",
  muted: "bg-forest text-white border border-white/15",
};

const clockSizeClasses: Record<FlipClockSize, string> = {
  sm: "text-2xl sm:text-3xl gap-1 sm:gap-1.5",
  md: "text-3xl sm:text-4xl gap-1.5 sm:gap-2",
  lg: "text-5xl sm:text-6xl gap-2",
  xl: "text-6xl sm:text-8xl gap-3",
};

const separatorSizeClasses: Record<FlipClockSize, string> = {
  sm: "text-xl sm:text-3xl",
  md: "text-2xl sm:text-4xl",
  lg: "text-5xl sm:text-6xl",
  xl: "text-6xl sm:text-8xl",
};

interface FlipUnitProps extends HTMLAttributes<HTMLDivElement> {
  digit: number | string;
  size?: FlipClockSize;
  variant?: FlipClockVariant;
}

const commonCardStyle =
  "absolute inset-x-0 overflow-hidden h-1/2 bg-inherit text-inherit";

const FlipUnit: FC<FlipUnitProps> = memo(function FlipUnit({
  digit,
  size = "sm",
  variant = "white",
  className,
}: FlipUnitProps) {
  const [prevDigit, setPrevDigit] = useState(digit);
  const [flipping, setFlipping] = useState(false);

  useEffect(() => {
    if (digit === prevDigit) return;

    // Snap initial SSR placeholder ("-") straight to real digit without a bogus mount flip
    if (prevDigit === "-") {
      const rafSnap = window.requestAnimationFrame(() => {
        setPrevDigit(digit);
      });
      return () => window.cancelAnimationFrame(rafSnap);
    }

    const rafStart = window.requestAnimationFrame(() => {
      setFlipping(true);
    });
    const timer = window.setTimeout(() => {
      setFlipping(false);
      setPrevDigit(digit);
    }, 550);

    return () => {
      window.cancelAnimationFrame(rafStart);
      window.clearTimeout(timer);
    };
  }, [digit, prevDigit]);

  const dividerClass =
    variant === "outline" || variant === "muted"
      ? "bg-white/20"
      : "bg-black/20";

  return (
    <div
      className={cx(
        "relative subpixel-antialiased [perspective:1000px] rounded-md overflow-hidden select-none",
        unitSizeClasses[size],
        unitVariantClasses[variant],
        className,
      )}
    >
      {/* 1. Background Top (The NEW digit waiting) */}
      <div className={cx(commonCardStyle, "rounded-t-md top-0")}>
        <DigitSpan position="top">{digit}</DigitSpan>
      </div>

      {/* 2. Background Bottom (The OLD digit staying) */}
      <div className={cx(commonCardStyle, "rounded-b-md translate-y-full")}>
        <DigitSpan position="bottom">{prevDigit}</DigitSpan>
      </div>

      {/* 3. Top Flap (The OLD digit falling down) */}
      <div
        className={cx(
          commonCardStyle,
          "z-20 origin-bottom flip-backface-hidden rounded-t-md",
          flipping && "animate-flip-top",
        )}
      >
        <DigitSpan position="top">{prevDigit}</DigitSpan>
      </div>

      {/* 4. Bottom Flap (The NEW digit appearing) */}
      <div
        className={cx(
          commonCardStyle,
          "z-10 origin-top flip-backface-hidden rounded-b-md translate-y-full",
          flipping && "animate-flip-bottom",
        )}
        style={{ transform: "rotateX(90deg)" }}
      >
        <DigitSpan position="bottom">{digit}</DigitSpan>
      </div>

      {/* Center Divider Shadow */}
      <div
        aria-hidden="true"
        className={cx(
          "absolute top-1/2 left-0 w-full h-px -translate-y-1/2 z-30",
          dividerClass,
        )}
      />
    </div>
  );
});

interface DigitSpanProps {
  children: ReactNode;
  position?: "top" | "bottom";
}

function DigitSpan({ children, position }: DigitSpanProps) {
  return (
    <span
      className="absolute left-0 right-0 w-full h-[200%] flex items-center justify-center font-mono font-extrabold tabular-nums leading-none"
      style={{
        top: position === "top" ? "0%" : "-100%",
      }}
    >
      {children}
    </span>
  );
}

function ClockSeparator({
  size = "sm",
  withLabelOffset = false,
}: {
  size?: FlipClockSize;
  withLabelOffset?: boolean;
}) {
  return (
    <span
      aria-hidden="true"
      className={cx(
        "text-center font-mono font-bold text-white/90 select-none leading-none",
        withLabelOffset ? "-translate-y-2.5" : "-translate-y-[6%]",
        separatorSizeClasses[size],
      )}
    >
      :
    </span>
  );
}

export interface FlipClockProps extends HTMLAttributes<HTMLDivElement> {
  countdown?: boolean;
  targetDate?: Date;
  size?: FlipClockSize;
  variant?: FlipClockVariant;
  showDays?: "auto" | "always" | "never";
  showLabels?: boolean;
  onComplete?: () => void;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  completed: boolean;
}

function getTime(countdown: boolean, targetDate?: Date): TimeLeft {
  const now = new Date();

  if (!countdown) {
    return {
      days: 0,
      hours: now.getHours(),
      minutes: now.getMinutes(),
      seconds: now.getSeconds(),
      completed: false,
    };
  }

  if (!targetDate) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, completed: true };
  }

  const diff = targetDate.getTime() - now.getTime();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, completed: true };
  }

  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    completed: false,
  };
}

export function FlipClock({
  countdown = false,
  targetDate,
  size = "sm",
  variant = "white",
  showDays = "auto",
  showLabels = false,
  onComplete,
  className,
  ...props
}: FlipClockProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const completedNotifiedRef = useRef(false);
  // Keep SSR output deterministic (Next.js cacheComponents safe) before hydrating live clock
  const [time, setTime] = useState<TimeLeft | null>(null);

  useEffect(() => {
    let inView = true;
    let intervalId: number | null = null;
    const target = rootRef.current;

    const syncTime = () => {
      const nextTime = getTime(countdown, targetDate);
      setTime((prev) => {
        if (
          prev &&
          prev.days === nextTime.days &&
          prev.hours === nextTime.hours &&
          prev.minutes === nextTime.minutes &&
          prev.seconds === nextTime.seconds &&
          prev.completed === nextTime.completed
        ) {
          return prev;
        }
        return nextTime;
      });
      if (nextTime.completed && !completedNotifiedRef.current) {
        completedNotifiedRef.current = true;
        onComplete?.();
      }
    };

    const startHeartbeat = () => {
      if (intervalId !== null || document.hidden || !inView) return;
      syncTime();
      intervalId = window.setInterval(syncTime, 250);
    };

    const stopHeartbeat = () => {
      if (intervalId !== null) {
        window.clearInterval(intervalId);
        intervalId = null;
      }
    };

    const observer =
      target && typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              inView = entries[0]?.isIntersecting ?? true;
              if (inView && !document.hidden) {
                startHeartbeat();
              } else {
                stopHeartbeat();
              }
            },
            { threshold: 0.01 },
          )
        : null;

    if (target && observer) {
      observer.observe(target);
    }

    const onVisibilityChange = () => {
      if (document.hidden) {
        stopHeartbeat();
      } else if (inView) {
        startHeartbeat();
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    startHeartbeat();

    return () => {
      stopHeartbeat();
      observer?.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [countdown, targetDate, onComplete]);

  const daysStr = time
    ? String(time.days).padStart(time.days >= 100 ? 3 : 2, "0")
    : "--";
  const hoursStr = time ? String(time.hours).padStart(2, "0") : "--";
  const minutesStr = time ? String(time.minutes).padStart(2, "0") : "--";
  const secondsStr = time ? String(time.seconds).padStart(2, "0") : "--";

  const shouldShowDays =
    countdown &&
    (showDays === "always" || (showDays === "auto" && (time?.days ?? 1) > 0));

  const renderGroup = (valueStr: string, prefix: string, label: string) => (
    <div className="flex flex-col items-center gap-1">
      <div className="flex items-center gap-1">
        {valueStr.split("").map((digit, i) => (
          <FlipUnit
            key={`${prefix}-${i}`}
            digit={digit}
            size={size}
            variant={variant}
          />
        ))}
      </div>
      {showLabels && (
        <span className="font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-white/80">
          {label}
        </span>
      )}
    </div>
  );

  return (
    <div
      ref={rootRef}
      role="timer"
      aria-live="off"
      className={cx(
        "relative flex justify-center items-center font-mono font-medium",
        clockSizeClasses[size],
        className,
      )}
      {...props}
    >
      <span className="sr-only">
        {time
          ? `${daysStr} days ${hoursStr} hours ${minutesStr} minutes ${secondsStr} seconds`
          : "Countdown initializing"}
      </span>

      {shouldShowDays && (
        <>
          {renderGroup(daysStr, "d", "Days")}
          <ClockSeparator size={size} withLabelOffset={showLabels} />
        </>
      )}

      {renderGroup(hoursStr, "hour", "Hrs")}
      <ClockSeparator size={size} withLabelOffset={showLabels} />
      {renderGroup(minutesStr, "minute", "Min")}
      <ClockSeparator size={size} withLabelOffset={showLabels} />
      {renderGroup(secondsStr, "second", "Sec")}
    </div>
  );
}

export default FlipClock;
