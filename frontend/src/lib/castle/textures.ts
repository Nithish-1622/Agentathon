import * as THREE from "three";
import type { TimelineGateSeed } from "../../data/timelineCastle";

export type CanvasDrawer = (g: CanvasRenderingContext2D, w: number, h: number) => void;

export function canvasTex(
  w: number,
  h: number,
  draw: CanvasDrawer,
  repeat?: [number, number]
): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  if (ctx) draw(ctx, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(...repeat);
  }
  return t;
}

export function drawShoji(g: CanvasRenderingContext2D, w: number, h: number, goldPanel = false) {
  if (goldPanel) {
    g.fillStyle = "#eabb42";
  } else {
    const gradient = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, h * 0.7);
    gradient.addColorStop(0, "#fff8e4");
    gradient.addColorStop(0.5, "#dcae26");
    gradient.addColorStop(1, "#45360a");
    g.fillStyle = gradient;
  }
  g.fillRect(0, 0, w, h);
  g.strokeStyle = "#0a0507";
  g.lineWidth = 6;
  for (let i = 1; i < 4; i++) {
    g.beginPath();
    g.moveTo((i * w) / 4, 0);
    g.lineTo((i * w) / 4, h);
    g.stroke();
  }
  for (let j = 1; j < 6; j++) {
    g.beginPath();
    g.moveTo(0, (j * h) / 6);
    g.lineTo(w, (j * h) / 6);
    g.stroke();
  }
  g.lineWidth = 18;
  g.strokeRect(0, 0, w, h);
}

export const drawWood: CanvasDrawer = (g, w, h) => {
  const palette = ["#141418", "#1a1814", "#101014", "#1f1c15"];
  for (let i = 0; i < 8; i++) {
    g.fillStyle = palette[i % 4];
    g.fillRect(0, (i * h) / 8, w, h / 8);
    g.strokeStyle = "rgba(0,0,0,.55)";
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(0, (i * h) / 8);
    g.lineTo(w, (i * h) / 8);
    g.stroke();
    g.strokeStyle = "rgba(220,174,38,.08)";
    for (let k = 0; k < 5; k++) {
      g.beginPath();
      const y = (i * h) / 8 + (Math.random() * h) / 8;
      g.moveTo(0, y);
      g.bezierCurveTo(w * 0.3, y + 3, w * 0.6, y - 3, w, y + 1);
      g.stroke();
    }
  }
};

export const drawTatami: CanvasDrawer = (g, w, h) => {
  g.fillStyle = "#18181b";
  g.fillRect(0, 0, w, h);
  g.strokeStyle = "rgba(220,174,38,.12)";
  for (let y = 0; y < h; y += 4) {
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(w, y);
    g.stroke();
  }
  g.fillStyle = "#09090b";
  g.fillRect(0, 0, 8, h);
  g.fillRect(w - 8, 0, 8, h);
};

export const drawPlaque =
  (n: Pick<TimelineGateSeed, "k" | "n" | "day" | "yr" | "what" | "at">): CanvasDrawer =>
  (g, w, h) => {
    const bg = g.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#14070a");
    bg.addColorStop(1, "#080406");
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = "#dcae26";
    g.lineWidth = 14;
    g.strokeRect(7, 7, w - 14, h - 14);
    g.strokeStyle = "rgba(255,255,255,.22)";
    g.lineWidth = 3;
    g.strokeRect(26, 26, w - 52, h - 52);

    g.textBaseline = "alphabetic";
    g.textAlign = "left";
    g.fillStyle = "#fbbf24";
    g.font = "800 34px 'Outfit', sans-serif";
    g.fillText("NIGHT " + n.n, 64, 86);

    g.textAlign = "right";
    g.fillStyle = "rgba(255,255,255,.35)";
    g.font = "800 54px 'Outfit', sans-serif";
    g.fillText(n.k, w - 64, 102);

    g.textAlign = "left";
    g.fillStyle = "#ffffff";
    g.font = "900 128px 'Outfit', sans-serif";
    const dw = g.measureText(n.day).width;
    g.fillStyle = "#efc444";
    g.font = "800 44px 'Space Grotesk', sans-serif";
    const yw = g.measureText(n.yr).width;
    const dateX = (w - dw - 24 - yw) / 2;
    g.fillStyle = "#ffffff";
    g.font = "900 128px 'Outfit', sans-serif";
    g.fillText(n.day, dateX, 234);
    g.fillStyle = "#efc444";
    g.font = "800 44px 'Space Grotesk', sans-serif";
    g.fillText(n.yr, dateX + dw + 24, 234);
  };
