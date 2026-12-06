"use client";

import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";

interface GifTextProps {
  text?: string;
  gif?: string;
  className?: string;
  containerClassName?: string;
}

export default function GifText({
  text = "CHAMAAC",
  gif = "/hero/ai-fill.gif",
  className,
  containerClassName,
}: GifTextProps) {
  const [loaded, setLoaded] = useState("");
  useEffect(() => {
    if (!gif) return;
    const image = new Image();
    image.onload = () => setLoaded(gif);
    image.src = gif;
    return () => { image.onload = null; };
  }, [gif]);

  return (
    <span className={cn("inline-flex items-center justify-center", containerClassName)}>
      <span
        data-loaded={!!gif && loaded === gif}
        className={cn(
          "select-none text-center font-extrabold uppercase",
          loaded === gif && gif ? "bg-cover bg-center bg-no-repeat bg-clip-text text-transparent" : "text-neutral-400",
          className,
        )}
        style={loaded === gif && gif ? { backgroundImage: `url("${gif}")` } : undefined}
      >
        {text}
      </span>
    </span>
  );
}
