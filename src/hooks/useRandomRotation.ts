import { useEffect, useState } from "react";

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function useRandomRotation(
  count: number,
  paused: boolean,
  minMs = 3000,
  maxMs = 8000,
): number {
  const [index, setIndex] = useState(0);
  const [hidden, setHidden] = useState(() => document.hidden);
  const [reduceMotion] = useState(prefersReducedMotion);

  useEffect(() => {
    const handleVisibility = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  const shouldRun = count > 1 && !paused && !hidden && !reduceMotion;

  useEffect(() => {
    if (!shouldRun) return undefined;

    const delay = minMs + Math.random() * (maxMs - minMs);
    const timer = window.setTimeout(() => {
      setIndex((current) => (current + 1) % count);
    }, delay);

    return () => window.clearTimeout(timer);
  }, [shouldRun, count, index, minMs, maxMs]);

  return count === 0 ? 0 : index % count;
}