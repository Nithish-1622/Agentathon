import { ShaderGradient, ShaderGradientCanvas } from '@shadergradient/react';

export function ShaderGradientBackground({
  animate,
  isHovered,
}: {
  animate: 'on' | 'off';
  isHovered: boolean;
}) {
  return (
    <ShaderGradientCanvas
      className="pointer-events-none absolute inset-0"
      style={{ position: 'absolute', inset: 0 }}
      pointerEvents="none"
      pixelDensity={1}
      fov={45}
    >
      <ShaderGradient
        animate={animate}
        brightness={isHovered ? 0.95 : 0.9}
        cAzimuthAngle={180}
        cDistance={3.6}
        cPolarAngle={90}
        cameraZoom={1}
        color1="#09090b"
        color2="#dcae26"
        color3="#7f661d"
        envPreset="lobby"
        grain="off"
        lightType="3d"
        positionX={-1.4}
        positionY={0}
        positionZ={0}
        range="disabled"
        rangeEnd={40}
        rangeStart={0}
        reflection={0.1}
        rotationX={0}
        rotationY={isHovered ? 20 : 10}
        rotationZ={50}
        shader="defaults"
        type="waterPlane"
        uAmplitude={isHovered ? 1.2 : 1}
        uDensity={1.3}
        uFrequency={5.5}
        uSpeed={isHovered ? 0.55 : 0.4}
        uStrength={isHovered ? 4.8 : 4}
        uTime={0}
        wireframe={false}
      />
    </ShaderGradientCanvas>
  );
}
