const duration = 1450;
const smooth = (value: number) => value * value * (3 - 2 * value);

type Particle = { x: number; y: number; angle: number; startX: number; startY: number; delay: number };

export function gatherParticles(
  canvas: HTMLCanvasElement, source: CanvasRenderingContext2D, color: string,
  onReveal: (opacity: number) => void, onFinish: () => void,
) {
  const context = canvas.getContext('2d');
  if (!context) return;
  const { width, height } = source.canvas;
  canvas.width = width;
  canvas.height = height;

  const pixels = source.getImageData(0, 0, width, height).data;
  const particles: Particle[] = [];
  for (let y = 0; y < height; y += 2) {
    for (let x = 0; x < width; x += 2) {
      if (pixels[(y * width + x) * 4 + 3] < 100) continue;
      const angle = Math.random() * Math.PI * 2;
      particles.push({
        x, y, angle,
        startX: width / 2 + Math.cos(angle) * width * (.14 + Math.random() * .37),
        startY: height / 2 + Math.sin(angle) * height * (.12 + Math.random() * .48),
        delay: .22 * x / width + Math.random() * .2,
      });
    }
  }
  if (!particles.length) return;

  let frame = 0;
  const started = performance.now();
  const finish = () => {
    cancelAnimationFrame(frame);
    onFinish();
  };
  const draw = (now: number) => {
    const progress = (now - started) / duration;
    if (progress >= 1) {
      finish();
      return;
    }
    context.clearRect(0, 0, width, height);
    context.fillStyle = color;
    for (const particle of particles) {
      const local = Math.max(0, Math.min(1, (progress - particle.delay) / .58));
      const eased = smooth(local);
      const arc = Math.sin(Math.PI * eased) * 12;
      const x = particle.startX + (particle.x - particle.startX) * eased + Math.cos(particle.angle) * arc;
      const y = particle.startY + (particle.y - particle.startY) * eased + Math.sin(particle.angle) * arc;
      context.globalAlpha = Math.min(1, local * 4) * (1 - smooth(Math.max(0, (progress - .78) / .22)));
      context.fillRect(x, y, 1.7, 1.7);
    }
    onReveal(smooth(Math.max(0, (progress - .78) / .22)));
    frame = requestAnimationFrame(draw);
  };
  onReveal(0);
  canvas.hidden = false;
  frame = requestAnimationFrame(draw);
  return () => cancelAnimationFrame(frame);
}
