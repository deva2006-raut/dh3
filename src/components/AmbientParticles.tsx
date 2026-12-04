import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface AmbientParticlesProps {
  variant?: 'petals' | 'hearts' | 'stars';
  count?: number;
}

const PETAL_POSITIONS = [
  { left: '6%', delay: 0, duration: 13, size: 14 },
  { left: '18%', delay: 2.5, duration: 15, size: 11 },
  { left: '34%', delay: 5.2, duration: 14, size: 13 },
  { left: '52%', delay: 1.4, duration: 16, size: 12 },
  { left: '68%', delay: 4.1, duration: 13.5, size: 15 },
  { left: '84%', delay: 6.3, duration: 15.5, size: 11 },
  { left: '93%', delay: 3.0, duration: 14.5, size: 13 },
];

export const AmbientParticles: React.FC<AmbientParticlesProps> = ({
  variant = 'petals',
  count = 6,
}) => {
  const shouldReduceMotion = useReducedMotion();
  if (shouldReduceMotion) return null;

  const items = PETAL_POSITIONS.slice(0, Math.min(count, PETAL_POSITIONS.length));

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {items.map((item, idx) => (
        <motion.span
          key={`${variant}-${idx}`}
          style={{ left: item.left }}
          initial={{ y: -30, opacity: 0, rotate: 0 }}
          animate={{
            y: ['0vh', '95vh'],
            x: [0, idx % 2 === 0 ? 18 : -18, 0],
            opacity: [0, 0.55, 0.45, 0],
            rotate: [0, idx % 2 === 0 ? 140 : -140],
          }}
          transition={{
            duration: item.duration,
            delay: item.delay,
            repeat: Infinity,
            ease: 'linear',
          }}
          className="absolute -top-6 select-none"
        >
          {variant === 'hearts' && (
            <svg
              width={item.size}
              height={item.size}
              viewBox="0 0 24 24"
              fill="rgba(228, 136, 163, 0.45)"
            >
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          )}
          {variant === 'petals' && (
            <svg
              width={item.size}
              height={item.size * 1.25}
              viewBox="0 0 20 26"
              fill="rgba(247, 201, 212, 0.68)"
            >
              <path d="M10 0C16 6 19 13 15 20C12 25 8 25 5 20C1 13 4 6 10 0Z" />
            </svg>
          )}
          {variant === 'stars' && (
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-lavender shadow-[0_0_8px_rgba(220,212,245,0.9)]" />
          )}
        </motion.span>
      ))}
    </div>
  );
};
