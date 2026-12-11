import { useCallback, useEffect, useRef, useState } from "react";

export type EntranceTrigger = "load" | "in-view";
export type EntrancePhase = "static" | "armed" | "playing";

interface UseEntranceOptions {
  trigger?: EntranceTrigger;
  once?: boolean;
  play?: boolean;
}

export function useEntrance<T extends HTMLElement = HTMLElement>({
  trigger = "load",
  once = true,
  play,
}: UseEntranceOptions = {}): [(node: T | null) => void, EntrancePhase, boolean] {
  const [node, setNode] = useState<T | null>(null);
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false,
  );
  const [inView, setInView] = useState(trigger === "load");
  const [hasEntered, setHasEntered] = useState(trigger === "load");
  const observerRef = useRef<IntersectionObserver | null>(null);

  const observe = useCallback((el: T | null) => {
    setNode(el);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReducedMotion(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (!node || typeof IntersectionObserver === "undefined") return;
    observerRef.current?.disconnect();

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        setInView(entry.isIntersecting);
        if (entry.isIntersecting) {
          setHasEntered(true);
        } else if (!once) {
          setHasEntered(false);
        }
      },
      { threshold: 0.1 },
    );

    io.observe(node);
    observerRef.current = io;
    return () => io.disconnect();
  }, [node, once]);

  let phase: EntrancePhase;
  if (reducedMotion) {
    phase = "static";
  } else if (typeof play === "boolean") {
    phase = play ? "playing" : "armed";
  } else if (trigger === "load") {
    phase = "playing";
  } else {
    phase = hasEntered ? "playing" : "armed";
  }

  return [observe, phase, inView];
}
