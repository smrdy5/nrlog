import { useEffect, useState } from 'react';
import { motion, useMotionTemplate, useMotionValue, useSpring } from 'framer-motion';

const FLOATING_NODES = [
  { id: 1, left: '12%', top: '20%', size: 5, color: 'bg-coral-400/45', duration: 9, delay: 0 },
  { id: 2, left: '84%', top: '16%', size: 4, color: 'bg-iris-400/45', duration: 11, delay: 1.2 },
  { id: 3, left: '72%', top: '76%', size: 6, color: 'bg-coral-500/35', duration: 12, delay: 0.4 },
  { id: 4, left: '22%', top: '78%', size: 4, color: 'bg-amber-300/40', duration: 10, delay: 2.1 },
  { id: 5, left: '52%', top: '12%', size: 3, color: 'bg-mint-400/35', duration: 8, delay: 1.5 },
  { id: 6, left: '90%', top: '54%', size: 5, color: 'bg-iris-400/35', duration: 13, delay: 0.8 },
];

export default function AmbientBackground({ unlocked = false }) {
  const pointerX = useMotionValue(typeof window !== 'undefined' ? window.innerWidth / 2 : 600);
  const pointerY = useMotionValue(typeof window !== 'undefined' ? window.innerHeight / 2 : 400);

  const smoothX = useSpring(pointerX, { stiffness: 90, damping: 24, mass: 0.8 });
  const smoothY = useSpring(pointerY, { stiffness: 90, damping: 24, mass: 0.8 });

  const [hasMoved, setHasMoved] = useState(false);

  useEffect(() => {
    const handleMove = (e) => {
      pointerX.set(e.clientX);
      pointerY.set(e.clientY);
      if (!hasMoved) setHasMoved(true);
    };
    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => window.removeEventListener('pointermove', handleMove);
  }, [hasMoved, pointerX, pointerY]);

  const maskImage = useMotionTemplate`radial-gradient(340px circle at ${smoothX}px ${smoothY}px, black 0%, transparent 72%)`;
  const cursorGlow = useMotionTemplate`radial-gradient(520px circle at ${smoothX}px ${smoothY}px, ${
    unlocked ? 'rgba(45, 212, 191, 0.13)' : 'rgba(240, 106, 106, 0.11)'
  }, rgba(124, 109, 242, 0.06) 42%, transparent 72%)`;

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden bg-obsidian-950">
      {/* Subtle static dot grid */}
      <div className="dot-grid-dim absolute inset-0" />

      {/* Pointer-revealed crisp dot grid */}
      <motion.div
        className="dot-grid absolute inset-0 opacity-80"
        style={{
          WebkitMaskImage: maskImage,
          maskImage,
          opacity: hasMoved ? 0.75 : 0.25,
        }}
      />

      {/* Pointer ambient glow */}
      <motion.div className="absolute inset-0" style={{ background: cursorGlow }} />

      {/* Breathing aurora orbs */}
      <motion.div
        animate={{
          x: [0, 48, -24, 0],
          y: [0, -32, 20, 0],
          scale: unlocked ? [1.05, 1.15, 1.05] : [1, 1.12, 1],
        }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
        className={`absolute -left-32 -top-32 h-[520px] w-[520px] rounded-full blur-[120px] transition-colors duration-1000 ${
          unlocked ? 'bg-mint-500/20' : 'bg-coral-500/20'
        }`}
      />
      <motion.div
        animate={{
          x: [0, -40, 30, 0],
          y: [0, 36, -24, 0],
          scale: [1.08, 0.96, 1.08],
        }}
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -bottom-40 -right-24 h-[560px] w-[560px] rounded-full bg-iris-500/20 blur-[130px]"
      />
      <motion.div
        animate={{
          x: [0, 26, -30, 0],
          y: [0, 18, -18, 0],
          opacity: [0.16, 0.28, 0.16],
        }}
        transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute left-1/2 top-1/3 h-[360px] w-[360px] -translate-x-1/2 rounded-full bg-amber-400/15 blur-[110px]"
      />

      {/* Drifting orbital nodes */}
      {FLOATING_NODES.map((node) => (
        <motion.span
          key={node.id}
          className={`absolute rounded-full ${node.color}`}
          style={{
            left: node.left,
            top: node.top,
            width: node.size,
            height: node.size,
          }}
          animate={{
            y: [0, -22, 6, 0],
            x: [0, 12, -8, 0],
            opacity: [0.25, 0.8, 0.35, 0.25],
            scale: [1, 1.35, 0.9, 1],
          }}
          transition={{
            duration: node.duration,
            delay: node.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}

      {/* Subtle film grain texture */}
      <div className="noise-overlay absolute inset-0 opacity-70" />
    </div>
  );
}
