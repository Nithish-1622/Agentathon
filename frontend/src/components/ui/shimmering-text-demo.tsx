"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import { ShimmeringText } from "@/components/ui/shimmering-text";

export default function ShimmeringTextDemo() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6">
      <ShimmeringText
        text="Shimmer"
        duration={1.5}
        className="text-balance text-center text-6xl font-semibold tracking-[-0.06em] text-foreground sm:text-8xl"
      />
    </main>
  );
}
