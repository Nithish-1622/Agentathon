type Tile = readonly [x: number, y: number, width: number, height: number];
const center = { x: 625, y: 270 };
const focalLength = 1250;
const shell: Tile = [0, 540, 400, 370];
const filmedLight: Tile = [0, 0, 960, 540];
const sideCraft: Tile = [760, 540, 100, 60];
const probe: Tile = [642, 645, 36, 36];
const coreHotspot = { x: 215.5, y: 196.5, radiusX: 54.5, radiusY: 46.5 };
const seamGlowMasks = new WeakMap<HTMLImageElement, HTMLCanvasElement>();
const seamDirections = [[1, 0], [0, 1], [1, 1], [1, -1]] as const;

// Screen coordinates and incoming velocities are sampled from the last four film frames.
// Lift the screen tangent onto the orbital plane while accounting for perspective.
function orbit(tile: Tile, x: number, y: number, z: number, vx: number, vy: number,
  wake = false, width = tile[2]) {
  const scale = 1 - z / focalLength;
  const px = x - center.x, py = y - center.y;
  const a = { x: px * scale, y: py * scale, z };
  const vz = -scale * (a.x * vx + a.y * vy) / (z - (a.x * px + a.y * py) / focalLength);
  const dx = scale * vx - px * vz / focalLength;
  const dy = scale * vy - py * vz / focalLength;
  const radius = Math.hypot(a.x, a.y, z);
  const initialSpeed = Math.hypot(dx, dy, vz) / radius;
  const b = { x: dx / initialSpeed, y: dy / initialSpeed, z: vz / initialSpeed };
  const period = 18 * (radius / 340) ** 1.5;
  return { tile, a, b, width: width * scale, speed: 2 * Math.PI / period, initialSpeed, wake };
}

const fleet = [
  orbit([400, 540, 221, 104], 469.5, 413, 245, 144, -24, true),
  orbit([400, 780, 156, 76], 905, 131, -124, 18, 24),
  orbit(sideCraft, 306, 188, -190, 6, 6),
  orbit([400, 645, 110, 129], 251, 245.5, 145, 270, 60, true),
  orbit([560, 780, 126, 84], 947, 392, 152, 96, -78, true),
  orbit(probe, 438, 134, -290, 6, .5),
  orbit([682, 645, 36, 36], 929, 262, -205, 2, -.5),
  orbit([722, 645, 36, 36], 787, 506, 95, 1, -6),
  // These two filmed satellites emerge from behind the shell later in the orbit.
  orbit(sideCraft, 701, 259, -304, -65, -23, false, 93),
  orbit(probe, 508, 352, -257, -42, 10, false, 22),
];

function project(craft: typeof fleet[number], time: number) {
  const settle = 2;
  const angle = time * craft.speed
    + (craft.initialSpeed - craft.speed) * settle * -Math.expm1(-time / settle);
  const c = Math.cos(angle), s = Math.sin(angle);
  const z = craft.a.z * c + craft.b.z * s;
  const zoom = focalLength / (focalLength - z);
  return { x: center.x + (craft.a.x * c + craft.b.x * s) * zoom,
    y: center.y + (craft.a.y * c + craft.b.y * s) * zoom, z, zoom, angle };
}

function stamp(ctx: CanvasRenderingContext2D, atlas: HTMLImageElement, tile: Tile,
  x: number, y: number, width = tile[2], height = tile[3]) {
  ctx.drawImage(atlas, tile[0] * 2, tile[1] * 2, tile[2] * 2, tile[3] * 2,
    x - width / 2, y - height / 2, width, height);
}

function hasPlateGapContrast(x: number, y: number, width: number, height: number,
  luminance: Float32Array, pixels: Uint8ClampedArray) {
  const index = y * width + x;
  const value = luminance[index];
  if (value < 8 || value > 100) return false;

  for (const [dx, dy] of seamDirections) {
    for (const distance of [1, 2, 3]) {
      const beforeX = x - dx * distance;
      const beforeY = y - dy * distance;
      const afterX = x + dx * distance;
      const afterY = y + dy * distance;
      if (beforeX < 0 || beforeX >= width || beforeY < 0 || beforeY >= height ||
        afterX < 0 || afterX >= width || afterY < 0 || afterY >= height) continue;

      const beforeIndex = beforeY * width + beforeX;
      const afterIndex = afterY * width + afterX;
      if (pixels[beforeIndex * 4 + 3] < 40 || pixels[afterIndex * 4 + 3] < 40) continue;
      const before = luminance[beforeIndex];
      const after = luminance[afterIndex];
      const brighter = Math.max(before, after);
      const darker = Math.min(before, after);
      if (brighter > 90 && brighter > value + 32 && brighter - darker > 38) return true;
    }
  }
  return false;
}

function getSeamGlowMask(atlas: HTMLImageElement) {
  const cached = seamGlowMasks.get(atlas);
  if (cached) return cached;

  const mask = document.createElement('canvas');
  mask.width = shell[2];
  mask.height = shell[3];
  const ctx = mask.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;

  ctx.drawImage(atlas, shell[0] * 2, shell[1] * 2, shell[2] * 2, shell[3] * 2,
    0, 0, mask.width, mask.height);
  const pixels = ctx.getImageData(0, 0, mask.width, mask.height);
  const luminance = new Float32Array(mask.width * mask.height);
  for (let index = 0; index < luminance.length; index++) {
    const pixelIndex = index * 4;
    luminance[index] = pixels.data[pixelIndex] * .2126
      + pixels.data[pixelIndex + 1] * .7152
      + pixels.data[pixelIndex + 2] * .0722;
  }

  for (let y = 0; y < mask.height; y++) {
    for (let x = 0; x < mask.width; x++) {
      const index = (y * mask.width + x) * 4;
      const alpha = pixels.data[index + 3];
      const gold = pixels.data[index];
      const green = pixels.data[index + 1];
      const blue = pixels.data[index + 2];
      const coreX = (x - coreHotspot.x) / coreHotspot.radiusX;
      const coreY = (y - coreHotspot.y) / coreHotspot.radiusY;
      const inCore = coreX ** 2 + coreY ** 2 < 1;
      const warmth = Math.min((gold - green * 1.12) / 48, (green - blue * 1.15) / 64);
      const warmGap = gold >= 70 && green >= 25 && gold > green * 1.18 && green > blue * 1.25;
      const darkPlateGap = alpha >= 40 && hasPlateGapContrast(x, y, mask.width, mask.height,
        luminance, pixels.data);
      if (alpha < 20 || (inCore && !darkPlateGap) || (!warmGap && !darkPlateGap)) {
        pixels.data[index + 3] = 0;
        continue;
      }

      pixels.data[index] = 255;
      pixels.data[index + 1] = 190;
      pixels.data[index + 2] = 92;
      pixels.data[index + 3] = Math.round(alpha * (warmGap ? Math.min(1, warmth) : .72));
    }
  }
  ctx.putImageData(pixels, 0, 0);
  seamGlowMasks.set(atlas, mask);
  return mask;
}

export function drawOrbFleet(ctx: CanvasRenderingContext2D, atlas: HTMLImageElement, time: number) {
  ctx.fillStyle = '#04090f';
  ctx.fillRect(0, 0, 960, 540);
  const ordered = fleet.map(craft => ({ craft, point: project(craft, time) }))
    .sort((left, right) => left.point.z - right.point.z);

  for (const near of [false, true]) {
    if (near) {
      stamp(ctx, atlas, shell, center.x, center.y);
      if (time < 2.4) {
        ctx.globalAlpha = (1 - time / 2.4) ** 2;
        stamp(ctx, atlas, filmedLight, 480, 270);
        ctx.globalAlpha = 1;
      }

      const restSeconds = 1;
      const pulseSeconds = 1;
      const phase = time % (restSeconds + pulseSeconds) - restSeconds;
      if (phase > 0) {
        const pulse = Math.sin(Math.PI * phase / pulseSeconds) ** 2;
        const seamGlow = getSeamGlowMask(atlas);
        if (seamGlow) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = .9 * pulse;
          const x = center.x - shell[2] / 2;
          const y = center.y - shell[3] / 2;
          ctx.shadowColor = '#ffc454';
          ctx.shadowBlur = 8;
          ctx.drawImage(seamGlow, x, y);
          ctx.shadowBlur = 0;
          ctx.drawImage(seamGlow, x, y);
          ctx.restore();
        }
      }
    }
    for (const { craft, point } of ordered) {
      if (craft.wake) {
        // Each wake contains only positions actually visited since the filmed ending.
        const age = Math.min(time, .58);
        let previous = project(craft, time - age);
        for (let i = 1; i <= 12; i++) {
          const next = project(craft, time - age * (1 - i / 12));
          if ((next.z >= 0) === near) {
            ctx.strokeStyle = `rgba(98,214,237,${.38 * (i / 12) ** 1.4})`;
            ctx.lineWidth = next.zoom;
            ctx.beginPath();
            ctx.moveTo(previous.x, previous.y);
            ctx.lineTo(next.x, next.y);
            ctx.stroke();
          }
          previous = next;
        }
      }
      if ((point.z >= 0) !== near) continue;
      const width = craft.width * point.zoom;
      ctx.save();
      ctx.translate(point.x, point.y);
      ctx.rotate(.13 * Math.sin(point.angle));
      ctx.scale(1 - .09 * Math.sin(point.angle) ** 2, 1);
      stamp(ctx, atlas, craft.tile, 0, 0, width, width * craft.tile[3] / craft.tile[2]);
      ctx.restore();
    }
  }
}
