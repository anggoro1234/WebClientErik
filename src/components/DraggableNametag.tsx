import React, { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';

interface DraggableNametagProps {
  name: string;
  role: string;
  containerWidth: number;
  containerHeight: number;
}

/**
 * Draggable Nametag Component
 * Interactive name badge that can be dragged around the photo
 * Inspired by modern portfolio interactions
 */
export const DraggableNametag: React.FC<DraggableNametagProps> = ({
  name,
  role,
  containerWidth,
  containerHeight,
}) => {
  const constraintsRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Motion values for smooth dragging
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  // Spring physics for natural movement
  const springConfig = { damping: 25, stiffness: 200 };
  const springX = useSpring(x, springConfig);
  const springY = useSpring(y, springConfig);

  // Initial position (bottom left with some margin)
  useEffect(() => {
    setMounted(true);
    // Position nametag at bottom-left initially
    const initialX = 20; // 20px from left
    const initialY = containerHeight - 100; // 100px from bottom
    x.set(initialX);
    y.set(initialY);
  }, [containerWidth, containerHeight, x, y]);

  if (!mounted) return null;

  return (
    <div
      ref={constraintsRef}
      className="absolute inset-0 pointer-events-none"
      style={{ width: containerWidth, height: containerHeight }}
    >
      <motion.div
        drag
        dragMomentum={false}
        dragElastic={0.1}
        dragConstraints={constraintsRef}
        onDragStart={() => setIsDragging(true)}
        onDragEnd={() => setIsDragging(false)}
        style={{
          x: springX,
          y: springY,
          touchAction: 'none',
        }}
        className="absolute pointer-events-auto cursor-grab active:cursor-grabbing"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        {/* Nametag Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8, rotate: -5 }}
          animate={{ 
            opacity: 1, 
            scale: 1, 
            rotate: isDragging ? -2 : 0,
          }}
          transition={{ 
            duration: 0.6, 
            delay: 0.8,
            type: 'spring',
            stiffness: 200,
            damping: 20,
          }}
          className={`relative select-none transition-shadow duration-200 ${
            isDragging 
              ? 'shadow-[0_20px_40px_-12px_rgba(16,24,43,0.4)]' 
              : 'shadow-[0_8px_24px_-8px_rgba(16,24,43,0.2)]'
          }`}
        >
          {/* Corner Brackets - Top */}
          <span
            aria-hidden="true"
            className="absolute -top-1 -left-1 h-3 w-3 border-t-2 border-l-2 border-[var(--color-orange-primary)] z-10"
          />
          <span
            aria-hidden="true"
            className="absolute -top-1 -right-1 h-3 w-3 border-t-2 border-r-2 border-[var(--color-orange-primary)] z-10"
          />
          
          {/* Main Card */}
          <div className="relative bg-[var(--color-bg-card)] border-2 border-[var(--color-orange-primary)] rounded-lg px-4 py-3 backdrop-blur-md">
            {/* Drag Handle Indicator */}
            <div className="absolute top-1.5 left-1/2 -translate-x-1/2 flex gap-1">
              <span className="w-1 h-1 rounded-full bg-[var(--color-orange-primary)]/40" />
              <span className="w-1 h-1 rounded-full bg-[var(--color-orange-primary)]/40" />
              <span className="w-1 h-1 rounded-full bg-[var(--color-orange-primary)]/40" />
            </div>

            {/* Content */}
            <div className="mt-2 min-w-[180px]">
              {/* Name */}
              <div className="flex items-center gap-2 mb-1">
                <div className="h-2 w-2 rounded-full bg-[var(--color-orange-primary)] animate-pulse" />
                <h3 className="font-display-wide text-sm font-bold text-[var(--color-navy-primary)] uppercase tracking-wider leading-tight">
                  {name}
                </h3>
              </div>
              
              {/* Role */}
              <p className="font-mono-tech text-[10px] text-[var(--color-text-muted)] tracking-wide uppercase pl-4">
                {role}
              </p>

              {/* Decorative Line */}
              <div className="mt-2 h-[2px] w-full bg-gradient-to-r from-[var(--color-orange-primary)] via-[var(--color-gold)] to-transparent rounded-full" />
            </div>
          </div>

          {/* Corner Brackets - Bottom */}
          <span
            aria-hidden="true"
            className="absolute -bottom-1 -left-1 h-3 w-3 border-b-2 border-l-2 border-[var(--color-gold)] z-10"
          />
          <span
            aria-hidden="true"
            className="absolute -bottom-1 -right-1 h-3 w-3 border-b-2 border-r-2 border-[var(--color-gold)] z-10"
          />

          {/* Glow Effect when dragging */}
          {isDragging && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 rounded-lg bg-[var(--color-orange-primary)]/10 blur-xl -z-10"
            />
          )}
        </motion.div>

        {/* Instruction Hint (shows briefly then fades) */}
        <motion.div
          initial={{ opacity: 1, y: 10 }}
          animate={{ opacity: 0, y: 0 }}
          transition={{ delay: 3, duration: 1 }}
          className="absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap pointer-events-none"
        >
          <span className="text-[9px] font-mono-tech text-[var(--color-text-muted)] bg-[var(--color-bg-card)]/90 px-2 py-1 rounded-full border border-[var(--color-border)]">
            Drag me! 🎯
          </span>
        </motion.div>
      </motion.div>
    </div>
  );
};
