import React, { useEffect, useRef } from 'react';

export type WeatherType = 'clear' | 'mist' | 'blizzard';
export type TimeOfDay = 'dawn' | 'noon' | 'alpenglow' | 'night';

interface WeatherOverlayProps {
  weather: WeatherType;
  timeOfDay: TimeOfDay;
}

interface Snowflake {
  x: number;
  y: number;
  radius: number;
  speedX: number;
  speedY: number;
  opacity: number;
}

export const WeatherOverlay: React.FC<WeatherOverlayProps> = ({ weather, timeOfDay }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    // Initialize particles
    const count = weather === 'blizzard' ? 280 : weather === 'mist' ? 50 : 0;
    const flakes: Snowflake[] = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: weather === 'blizzard' ? Math.random() * 2.8 + 0.8 : Math.random() * 1.8 + 0.5,
      speedX: weather === 'blizzard' ? Math.random() * 7 + 4 : Math.random() * 1.2 + 0.3,
      speedY: weather === 'blizzard' ? Math.random() * 4.5 + 2.5 : Math.random() * 0.8 + 0.3,
      opacity: Math.random() * 0.65 + 0.25,
    }));

    let time = 0;

    const render = () => {
      time += 0.01;
      ctx.clearRect(0, 0, width, height);

      if (weather === 'mist' || weather === 'blizzard') {
        // Draw high-altitude cloud/mist banks
        const mistAlpha = weather === 'blizzard' ? 0.22 : 0.14;
        const grad = ctx.createLinearGradient(0, 0, 0, height);
        grad.addColorStop(0, `rgba(203, 213, 225, ${mistAlpha})`);
        grad.addColorStop(0.5, `rgba(148, 163, 184, ${mistAlpha * 0.5})`);
        grad.addColorStop(1, `rgba(15, 23, 42, ${mistAlpha * 0.9})`);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      }

      if (count > 0) {
        for (const f of flakes) {
          ctx.beginPath();
          if (weather === 'blizzard') {
            // Draw wind-streaked snow
            ctx.moveTo(f.x, f.y);
            ctx.lineTo(f.x - f.speedX * 1.8, f.y - f.speedY * 1.2);
            ctx.strokeStyle = `rgba(248, 250, 252, ${f.opacity})`;
            ctx.lineWidth = f.radius;
            ctx.lineCap = 'round';
            ctx.stroke();
          } else {
            ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(241, 245, 249, ${f.opacity * 0.7})`;
            ctx.fill();
          }

          f.x += f.speedX + Math.sin(time + f.y * 0.01) * 0.5;
          f.y += f.speedY;

          if (f.x > width + 20) f.x = -20;
          if (f.y > height + 20) {
            f.y = -10;
            f.x = Math.random() * width;
          }
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, [weather]);

  // Atmospheric lighting tint per time of day
  const getLightingClass = () => {
    switch (timeOfDay) {
      case 'dawn':
        return 'bg-gradient-to-b from-indigo-950/35 via-rose-500/15 to-amber-500/10 mix-blend-screen';
      case 'alpenglow':
        return 'bg-gradient-to-b from-purple-950/40 via-orange-600/25 to-rose-500/20 mix-blend-color-dodge';
      case 'night':
        return 'bg-slate-950/55 mix-blend-multiply';
      case 'noon':
      default:
        return 'bg-transparent';
    }
  };

  return (
    <>
      {/* Color grading lighting overlay */}
      <div
        className={`pointer-events-none fixed inset-0 z-10 transition-all duration-1000 ${getLightingClass()}`}
      />
      {/* Vignette for cinematic documentary feel */}
      <div
        className="pointer-events-none fixed inset-0 z-10"
        style={{
          background:
            timeOfDay === 'night'
              ? 'radial-gradient(circle at center, rgba(2,6,23,0.15) 35%, rgba(2,6,23,0.75) 100%)'
              : 'radial-gradient(circle at center, transparent 50%, rgba(2,6,23,0.55) 100%)',
        }}
      />
      {/* Weather particle canvas */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 z-10"
      />
    </>
  );
};
