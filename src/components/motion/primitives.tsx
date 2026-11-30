import React from 'react';
import { motion, useScroll, useSpring, type HTMLMotionProps, type Variants } from 'motion/react';

/** Kurva easing "expo out" yang terasa mahal & halus di semua transisi. */
export const EASE = [0.22, 1, 0.36, 1] as const;

/** Pegas lembut untuk hover dan masuknya kartu. */
export const SOFT_SPRING = { type: 'spring', stiffness: 260, damping: 24, mass: 0.8 } as const;

type Direction = 'up' | 'down' | 'left' | 'right' | 'none';

const offsetFor = (direction: Direction, distance: number) => {
  switch (direction) {
    case 'up':
      return { x: 0, y: distance };
    case 'down':
      return { x: 0, y: -distance };
    case 'left':
      return { x: distance, y: 0 };
    case 'right':
      return { x: -distance, y: 0 };
    default:
      return { x: 0, y: 0 };
  }
};

/*
 * Catatan performa: animasi masuk memakai transform + opacity saja.
 * Efek blur (filter) sengaja dibuang dari animasi masuk karena memaksa browser
 * menggambar ulang tiap frame dan jadi penyebab scroll terasa patah-patah.
 */

/* -------------------------------------------------------------------------- */
/*  Reveal — muncul halus (fade + slide) saat masuk viewport                  */
/* -------------------------------------------------------------------------- */
interface RevealProps extends Omit<HTMLMotionProps<'div'>, 'initial' | 'animate'> {
  delay?: number;
  duration?: number;
  distance?: number;
  direction?: Direction;
  amount?: number;
  once?: boolean;
}

export const Reveal: React.FC<RevealProps> = ({
  children,
  delay = 0,
  duration = 0.85,
  distance = 28,
  direction = 'up',
  amount = 0.25,
  once = true,
  ...rest
}) => {
  const { x, y } = offsetFor(direction, distance);
  return (
    <motion.div
      initial={{ opacity: 0, x, y }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once, amount, margin: '0px 0px -6% 0px' }}
      transition={{ duration, delay, ease: EASE }}
      {...rest}
    >
      {children}
    </motion.div>
  );
};

/* -------------------------------------------------------------------------- */
/*  Eyebrow — label kecil dengan garis yang "ditarik" dari kiri               */
/* -------------------------------------------------------------------------- */
export const Eyebrow: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => (
  <motion.p
    className={`flex items-center gap-3 ${className}`}
    initial="hidden"
    whileInView="show"
    viewport={{ once: true, amount: 0.8 }}
    variants={{ hidden: {}, show: { transition: { staggerChildren: 0.1 } } }}
  >
    <motion.span
      aria-hidden="true"
      className="block h-px w-10 origin-left bg-amber-500"
      variants={{
        hidden: { scaleX: 0 },
        show: { scaleX: 1, transition: { duration: 0.8, ease: EASE } },
      }}
    />
    <motion.span
      variants={{
        hidden: { opacity: 0, x: -12 },
        show: { opacity: 1, x: 0, transition: { duration: 0.7, ease: EASE } },
      }}
    >
      {children}
    </motion.span>
  </motion.p>
);

/* -------------------------------------------------------------------------- */
/*  Stagger — container + item untuk animasi berurutan                        */
/* -------------------------------------------------------------------------- */
export const staggerContainer = (stagger = 0.1, delayChildren = 0): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: stagger, delayChildren } },
});

export const staggerItem: Variants = {
  hidden: { opacity: 0, y: 36, scale: 0.985 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.85, ease: EASE },
  },
};

interface StaggerProps extends Omit<HTMLMotionProps<'div'>, 'variants' | 'initial' | 'animate'> {
  stagger?: number;
  delayChildren?: number;
  amount?: number;
  /** true = jalan saat masuk viewport, false = langsung saat dipasang */
  inView?: boolean;
  /** false = animasi diulang setiap kali masuk layar */
  once?: boolean;
}

export const Stagger: React.FC<StaggerProps> = ({
  children,
  stagger = 0.1,
  delayChildren = 0,
  amount = 0.15,
  inView = true,
  once = true,
  ...rest
}) => (
  <motion.div
    initial="hidden"
    {...(inView
      ? { whileInView: 'show', viewport: { once, amount, margin: '0px 0px -6% 0px' } }
      : { animate: 'show' })}
    variants={staggerContainer(stagger, delayChildren)}
    {...rest}
  >
    {children}
  </motion.div>
);

export const StaggerItem: React.FC<Omit<HTMLMotionProps<'div'>, 'variants'>> = ({
  children,
  ...rest
}) => (
  <motion.div variants={staggerItem} {...rest}>
    {children}
  </motion.div>
);

/* -------------------------------------------------------------------------- */
/*  ScrollProgress — garis progres amber di paling atas halaman               */
/* -------------------------------------------------------------------------- */
export const ScrollProgress: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 160, damping: 32, mass: 0.3 });
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-gradient-to-r from-[#EA580C] via-amber-400 to-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.65)]"
      style={{ scaleX }}
    />
  );
};
