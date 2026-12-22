import { motion } from 'framer-motion';

const PARTICLES = Array.from({ length: 18 }, (_, i) => {
  const angle = (i / 18) * Math.PI * 2;
  const dist = 70 + (i % 3) * 34;
  return {
    id: i,
    x: Math.cos(angle) * dist,
    y: Math.sin(angle) * dist,
    color: ['#f06a6a', '#2dd4bf', '#7c6df2', '#fbbf24'][i % 4],
    size: i % 2 === 0 ? 7 : 5,
  };
});

export default function UnlockBurst({ active }) {
  if (!active) return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center overflow-visible">
      {PARTICLES.map((p) => (
        <motion.span
          key={p.id}
          initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
          animate={{ x: p.x, y: p.y, scale: [0, 1.25, 0], opacity: [1, 0.9, 0] }}
          transition={{ duration: 0.78, ease: [0.22, 1, 0.36, 1] }}
          style={{
            backgroundColor: p.color,
            width: p.size,
            height: p.size,
          }}
          className="absolute rounded-full"
        />
      ))}
    </div>
  );
}
