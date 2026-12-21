import { useState, type ReactNode } from 'react';

interface InteractiveTiltCardProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
}

export function InteractiveTiltCard({
  children,
  className = '',
  maxTilt = 7,
}: InteractiveTiltCardProps) {
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 50, active: false });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rotateY = (px - 0.5) * 2 * maxTilt;
    const rotateX = (0.5 - py) * 2 * maxTilt;
    setTilt({
      rotateX,
      rotateY,
      glareX: px * 100,
      glareY: py * 100,
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 50, active: false });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ perspective: '1000px' }}
      className="h-full"
    >
      <div
        style={{
          transform: `rotateX(${tilt.rotateX.toFixed(2)}deg) rotateY(${tilt.rotateY.toFixed(2)}deg)`,
          transition: tilt.active
            ? 'transform 90ms ease-out'
            : 'transform 380ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
        className={`relative h-full preserve-3d will-change-transform ${className}`}
      >
        <div
          aria-hidden="true"
          style={{
            opacity: tilt.active ? 1 : 0,
            background: `radial-gradient(280px circle at ${tilt.glareX}% ${tilt.glareY}%, rgba(245, 176, 0, 0.14), transparent 72%)`,
          }}
          className="pointer-events-none absolute inset-0 transition-opacity duration-200 z-10"
        />
        {children}
      </div>
    </div>
  );
}
