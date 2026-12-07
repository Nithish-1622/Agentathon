"use client";

import React, { useState } from "react";
import { motion } from "motion/react";

interface VariableFontHoverProps {
  label: string;
  fromFontVariationSettings?: string;
  toFontVariationSettings?: string;
  staggerDuration?: number;
  staggerFrom?: "first" | "last" | "center";
  className?: string;
  onClick?: () => void;
}

export const VariableFontHover: React.FC<VariableFontHoverProps> = ({
  label,
  fromFontVariationSettings = "'wght' 400",
  toFontVariationSettings = "'wght' 700",
  staggerDuration = 0.03,
  staggerFrom = "center",
  className = "",
  onClick,
}) => {
  const [hovered, setHovered] = useState(false);
  const chars = Array.from(label);
  const mid = (chars.length - 1) / 2;

  const getDelay = (i: number) => {
    if (staggerFrom === "first") return i * staggerDuration;
    if (staggerFrom === "last") return (chars.length - 1 - i) * staggerDuration;
    return Math.abs(i - mid) * staggerDuration;
  };

  return (
    <span
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`inline-flex items-center whitespace-pre ${className}`}
    >
      {chars.map((char, i) => (
        <motion.span
          key={i}
          animate={{
            fontVariationSettings: hovered
              ? toFontVariationSettings
              : fromFontVariationSettings,
          }}
          transition={{
            duration: 0.22,
            delay: getDelay(i),
            ease: "easeOut",
          }}
          style={{
            display: "inline-block",
            fontVariationSettings: fromFontVariationSettings,
          }}
        >
          {char === " " ? "\u00A0" : char}
        </motion.span>
      ))}
    </span>
  );
};

export default VariableFontHover;
