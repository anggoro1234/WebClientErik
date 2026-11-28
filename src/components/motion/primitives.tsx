import React, { useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type HTMLMotionProps,
  type Variants,
} from 'motion/react';

/** Kurva easing "expo out" yang terasa mahal & halus di semua transisi. */
export const EASE = [0.22, 1, 0.36, 1] as const;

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

/* -------------------------------------------------------------------------- */
/*  Reveal — muncul halus (fade + slide + blur) saat masuk viewport           */
/* -------------------------------------------------------------------------- */
interface RevealProps extends Omit<HTMLMotionProps<'div'>, 'initial' | 'animate'> {
  delay?: number;
  duration?: number;
  distance?: number;
  direction?: Direction;
  blur?: boolean;
  amount?: number;
  once?: boolean;
}

export const Reveal: React.FC<RevealProps> = ({
  children,
  delay = 0,
  duration = 0.9,
  distance = 36,
  direction = 'up',
  blur = false,
  amount = 0.25,
  once = false,
  ...rest
}) => {
  const { x, y } = offsetFor(direction, distance);
  return (
    <motion.div
      initial={{ opacity: 0, x, y, ...(blur ? { filter: 'blur(10px)' } : {}) }}
      whileInView={{ opacity: 1, x: 0, y: 0, ...(blur ? { filter: 'blur(0px)' } : {}) }}
      viewport={{ once, amount, margin: '0px 0px -8% 0px' }}
      transition={{ duration, delay, ease: EASE }}
      {...rest}
    >
      {children}
    </motion.div>
  );
};

/* -------------------------------------------------------------------------- */
/*  Acak deterministik — supaya posisi awal tiap huruf selalu sama            */
/* -------------------------------------------------------------------------- */
const rand = (i: number, salt: number) => {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

const letterVariants: Variants = {
  hidden: (i: number) => ({
    opacity: 0,
    x: (rand(i, 1) - 0.5) * 620,
    y: (rand(i, 2) - 0.5) * 420,
    rotate: (rand(i, 3) - 0.5) * 220,
    scale: 0.2 + rand(i, 4) * 0.9,
    filter: 'blur(10px)',
  }),
  show: {
    opacity: 1,
    x: 0,
    y: 0,
    rotate: 0,
    scale: 1,
    filter: 'blur(0px)',
    transition: { type: 'spring', stiffness: 95, damping: 12, mass: 0.9 },
  },
};

const wordVariants: Variants = {
  hidden: (i: number) => ({
    opacity: 0,
    x: (rand(i, 5) - 0.5) * 340,
    y: (rand(i, 6) - 0.5) * 220 + 50,
    rotate: (rand(i, 7) - 0.5) * 50,
    filter: 'blur(6px)',
  }),
  show: {
    opacity: 1,
    x: 0,
    y: 0,
    rotate: 0,
    filter: 'blur(0px)',
    transition: { type: 'spring', stiffness: 110, damping: 15 },
  },
};

/* -------------------------------------------------------------------------- */
/*  AnimatedHeading — setiap HURUF terbang dari posisi acak lalu menyusun     */
/*  dirinya menjadi judul. Diulang setiap kali bagian ini masuk layar.        */
/* -------------------------------------------------------------------------- */
interface AnimatedHeadingProps {
  as?: 'h1' | 'h2' | 'h3';
  text: string;
  className?: string;
  style?: React.CSSProperties;
  id?: string;
  delay?: number;
  once?: boolean;
}

export const AnimatedHeading: React.FC<AnimatedHeadingProps> = ({
  as = 'h2',
  text,
  className,
  style,
  id,
  delay = 0,
  once = false,
}) => {
  const Tag = motion[as];
  const words = text.split(' ');
  let letterIndex = 0;
  return (
    <Tag
      id={id}
      className={className}
      style={style}
      initial="hidden"
      whileInView="show"
      viewport={{ once, amount: 0.7 }}
      variants={{
        hidden: {},
        show: { transition: { staggerChildren: 0.035, delayChildren: delay } },
      }}
      aria-label={text}
    >
      {words.map((word, wi) => (
        <React.Fragment key={`${word}-${wi}`}>
          <span aria-hidden="true" className="inline-block whitespace-nowrap">
            {word.split('').map((ch) => {
              const idx = letterIndex++;
              return (
                <motion.span
                  key={idx}
                  custom={idx}
                  variants={letterVariants}
                  className="inline-block will-change-transform"
                >
                  {ch}
                </motion.span>
              );
            })}
          </span>
          {wi < words.length - 1 ? ' ' : null}
        </React.Fragment>
      ))}
    </Tag>
  );
};

/* -------------------------------------------------------------------------- */
/*  AssembleText — paragraf: setiap KATA datang dari arah acak lalu tersusun  */
/* -------------------------------------------------------------------------- */
interface AssembleTextProps {
  text: string;
  as?: 'p' | 'h3' | 'span';
  className?: string;
  style?: React.CSSProperties;
  stagger?: number;
  delay?: number;
  once?: boolean;
}

export const AssembleText: React.FC<AssembleTextProps> = ({
  text,
  as = 'p',
  className,
  style,
  stagger = 0.025,
  delay = 0,
  once = false,
}) => {
  const Tag = motion[as];
  const words = text.split(' ');
  return (
    <Tag
      className={className}
      style={style}
      initial="hidden"
      whileInView="show"
      viewport={{ once, amount: 0.5 }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: stagger, delayChildren: delay } } }}
      aria-label={text}
    >
      {words.map((word, i) => (
        <React.Fragment key={`${word}-${i}`}>
          <motion.span
            aria-hidden="true"
            custom={i}
            variants={wordVariants}
            className="inline-block will-change-transform"
          >
            {word}
          </motion.span>
          {i < words.length - 1 ? ' ' : null}
        </React.Fragment>
      ))}
    </Tag>
  );
};

/* -------------------------------------------------------------------------- */
/*  flyIn — elemen datang dari arah berbeda-beda (kiri, kanan, bawah, ...)    */
/*  pakai prop `custom={indeks}` pada elemen anak.                            */
/* -------------------------------------------------------------------------- */
const FLY_DIRS = [
  { x: -260, y: 0, r: -8 }, // dari kiri
  { x: 0, y: 240, r: 0 }, // dari bawah
  { x: 260, y: 0, r: 8 }, // dari kanan
  { x: -200, y: 200, r: -6 }, // kiri-bawah
  { x: 200, y: -180, r: 6 }, // kanan-atas
];

export const flyIn: Variants = {
  hidden: (i: number = 0) => {
    const d = FLY_DIRS[i % FLY_DIRS.length];
    return { opacity: 0, x: d.x, y: d.y, rotate: d.r, scale: 0.8 };
  },
  show: {
    opacity: 1,
    x: 0,
    y: 0,
    rotate: 0,
    scale: 1,
    transition: { type: 'spring', stiffness: 70, damping: 14, mass: 1 },
  },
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
    viewport={{ once: false, amount: 1 }}
    variants={{ hidden: {}, show: { transition: { staggerChildren: 0.12 } } }}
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
        hidden: { opacity: 0, x: -14 },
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
export const staggerContainer = (stagger = 0.12, delayChildren = 0): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: stagger, delayChildren } },
});

export const staggerItem: Variants = {
  hidden: { opacity: 0, y: 44, filter: 'blur(8px)' },
  show: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.9, ease: EASE },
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
  stagger = 0.12,
  delayChildren = 0,
  amount = 0.2,
  inView = true,
  once = false,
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
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.3 });
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-gradient-to-r from-[#EA580C] via-amber-400 to-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.65)]"
      style={{ scaleX }}
    />
  );
};

/* -------------------------------------------------------------------------- */
/*  SectionUnfold — satu "halaman" membuka dari kartu bersudut membulat       */
/*  menjadi layar penuh mengikuti scroll (scroll-linked, tanpa re-render).    */
/* -------------------------------------------------------------------------- */
export const SectionUnfold: React.FC<{
  children: React.ReactNode;
  className?: string;
  /** seberapa "tertutup" posisi awal, dalam persen */
  inset?: number;
  radius?: number;
}> = ({ children, className, inset = 5, radius = 40 }) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'start 0.1'],
  });
  const clipPath = useTransform(
    scrollYProgress,
    [0, 1],
    [
      `inset(${inset}% ${inset}% 0% ${inset}% round ${radius}px ${radius}px 0px 0px)`,
      'inset(0% 0% 0% 0% round 0px 0px 0px 0px)',
    ],
  );
  const opacity = useTransform(scrollYProgress, [0, 0.5], [0.1, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [160, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.9, 1]);
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div ref={ref} className={className} style={{ clipPath, opacity, y, scale }}>
      {children}
    </motion.div>
  );
};
