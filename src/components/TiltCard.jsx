import { useRef } from 'react';
import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from 'framer-motion';

export default function TiltCard({ children, className = '', maxTilt = 5.5 }) {
  const ref = useRef(null);
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);
  const glowX = useMotionValue(50);
  const glowY = useMotionValue(50);
  const hovering = useMotionValue(0);

  const rotateX = useSpring(useTransform(mouseY, [0, 1], [maxTilt, -maxTilt]), {
    stiffness: 180,
    damping: 22,
  });
  const rotateY = useSpring(useTransform(mouseX, [0, 1], [-maxTilt, maxTilt]), {
    stiffness: 180,
    damping: 22,
  });
  const smoothOpacity = useSpring(hovering, { stiffness: 180, damping: 24 });

  const sheen = useMotionTemplate`radial-gradient(380px circle at ${glowX}% ${glowY}%, rgba(255, 255, 255, 0.11), transparent 62%)`;

  const handleMove = (e) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    mouseX.set(px);
    mouseY.set(py);
    glowX.set(px * 100);
    glowY.set(py * 100);
    hovering.set(1);
  };

  const handleLeave = () => {
    mouseX.set(0.5);
    mouseY.set(0.5);
    hovering.set(0);
  };

  return (
    <div style={{ perspective: 1100 }} className="w-full">
      <motion.div
        ref={ref}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
        className={`relative rounded-[26px] ${className}`}
      >
        {/* Dynamic spotlight border sheen */}
        <motion.div
          aria-hidden="true"
          style={{ background: sheen, opacity: smoothOpacity }}
          className="pointer-events-none absolute -inset-px rounded-[27px] z-20"
        />
        {children}
      </motion.div>
    </div>
  );
}
