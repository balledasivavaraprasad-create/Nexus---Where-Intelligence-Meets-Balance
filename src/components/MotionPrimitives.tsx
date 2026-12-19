import React, { useRef, useState, useEffect } from 'react';
import { motion } from 'motion/react';

export const APPLE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
export const SILK_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

/**
 * ScrollProgressLine: Ultra-fine Apple-inspired hairline scroll progress indicator
 */
interface ScrollProgressLineProps {
  progress: number;
}

export const ScrollProgressLine: React.FC<ScrollProgressLineProps> = ({ progress }) => {
  return (
    <div className="fixed top-0 left-0 right-0 h-[2px] z-50 pointer-events-none bg-[#111111]/[0.04]">
      <div
        className="h-full origin-left bg-[#111111] transition-transform duration-150 ease-out"
        style={{ transform: `scaleX(${Math.max(0, Math.min(1, progress))})` }}
      />
    </div>
  );
};

/**
 * LuminousCard: Tactile Apple-style surface (pure white or matte obsidian) with
 * gentle cursor-following specular sheen and micro-elevation on hover.
 */
interface LuminousCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  variant?: 'white' | 'obsidian' | 'stone';
  sheen?: boolean;
  interactive?: boolean;
  className?: string;
}

export const LuminousCard: React.FC<LuminousCardProps> = ({
  children,
  variant = 'white',
  sheen = true,
  interactive,
  className = '',
  onClick,
  ...rest
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [cursor, setCursor] = useState({ x: 50, y: 50, active: false });

  const isClickable = Boolean(onClick) || Boolean(interactive);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!sheen) return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * 100;
    const py = ((e.clientY - rect.top) / rect.height) * 100;
    setCursor({ x: px, y: py, active: true });
  };

  const handleMouseLeave = () => {
    setCursor((prev) => ({ ...prev, active: false }));
  };

  const surfaceClass =
    variant === 'obsidian'
      ? `obsidian-surface ${isClickable ? 'obsidian-surface-interactive cursor-pointer' : ''}`
      : variant === 'stone'
      ? `stone-surface ${isClickable ? 'cursor-pointer transition-colors hover:bg-[#E5E0D5]' : ''}`
      : `editorial-surface ${isClickable ? 'editorial-surface-interactive cursor-pointer' : ''}`;

  const sheenGradient =
    variant === 'obsidian'
      ? `radial-gradient(380px circle at ${cursor.x}% ${cursor.y}%, rgba(245, 243, 238, 0.1), transparent 65%)`
      : `radial-gradient(360px circle at ${cursor.x}% ${cursor.y}%, rgba(214, 198, 172, 0.18), transparent 68%)`;

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      className={`relative overflow-hidden ${surfaceClass} ${className}`}
      {...rest}
    >
      {sheen && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: cursor.active ? 1 : 0,
            background: sheenGradient,
          }}
        />
      )}
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
};

/**
 * EditorialReveal: Apple-keynote scroll reveal with subtle scale-settle (0.985 -> 1)
 * and effortless vertical deceleration.
 */
interface EditorialRevealProps {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  scale?: boolean;
  className?: string;
}

export const EditorialReveal: React.FC<EditorialRevealProps> = ({
  children,
  delay = 0,
  y = 20,
  scale = true,
  className = '',
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y, scale: scale ? 0.985 : 1 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.72, delay, ease: APPLE_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

/**
 * MaskedHeadlineReveal: Smooth typographic curtain reveal for hero titles
 */
interface MaskedHeadlineRevealProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}

export const MaskedHeadlineReveal: React.FC<MaskedHeadlineRevealProps> = ({
  children,
  delay = 0,
  className = '',
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay, ease: APPLE_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

/**
 * AnimatedNumber: Smoothly eases numeric telemetry values with strict tabular-nums stability.
 */
interface AnimatedNumberProps {
  value: number;
  suffix?: string;
  prefix?: string;
  decimals?: number;
  className?: string;
}

export const AnimatedNumber: React.FC<AnimatedNumberProps> = ({
  value,
  suffix = '',
  prefix = '',
  decimals = 0,
  className = '',
}) => {
  const [displayValue, setDisplayValue] = useState(value);
  const prevRef = useRef(value);

  useEffect(() => {
    const start = prevRef.current;
    const diff = value - start;
    if (Math.abs(diff) < 0.001) return;

    let rafId = 0;
    const duration = 720;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - t, 4);
      const next = start + diff * eased;
      setDisplayValue(next);
      if (t < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        prevRef.current = value;
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [value]);

  return (
    <span className={`tabular-nums ${className}`}>
      {prefix}
      {decimals > 0 ? displayValue.toFixed(decimals) : Math.round(displayValue)}
      {suffix}
    </span>
  );
};
