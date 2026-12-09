import { useEffect, useState } from "react";
import { useInView } from "react-intersection-observer";

type MetricCountProps = {
  value: number;
  prefix?: string;
  suffix?: string;
  durationMs?: number;
};

export function MetricCount({
  value,
  prefix = "",
  suffix = "",
  durationMs = 1400,
}: MetricCountProps) {
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.45,
  });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplay(value);
      return;
    }

    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      const eased = 1 - (1 - t) ** 3;
      setDisplay(Math.round(value * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value, durationMs]);

  return (
    <span ref={ref} className="metric-value">
      {prefix}
      {display}
      {suffix}
    </span>
  );
}
