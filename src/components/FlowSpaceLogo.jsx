import { motion } from 'framer-motion';

export default function FlowSpaceLogo({ size = 40, unlocked = false }) {
  return (
    <motion.div
      whileHover={{ rotate: 120, scale: 1.06 }}
      transition={{ type: 'spring', stiffness: 260, damping: 18 }}
      className="relative inline-flex items-center justify-center rounded-xl border border-white/10 bg-obsidian-850/90 shadow-lg"
      style={{ width: size, height: size }}
    >
      {/* Subtle inner halo */}
      <motion.span
        initial={false}
        animate={{ opacity: unlocked ? 0.5 : 0.25, scale: unlocked ? 1.2 : 1 }}
        transition={{ duration: 0.6 }}
        className={`absolute inset-0 rounded-xl blur-md ${
          unlocked ? 'bg-mint-500/40' : 'bg-coral-500/40'
        }`}
      />
      <svg
        width={size * 0.62}
        height={size * 0.62}
        viewBox="0 0 32 32"
        fill="none"
        className="relative z-10"
        aria-hidden="true"
      >
        <motion.circle
          cx="16"
          cy="9.2"
          r="5.2"
          initial={false}
          animate={{
            y: unlocked ? -1 : 0,
            fill: unlocked ? '#2dd4bf' : '#f06a6a',
          }}
          transition={{ type: 'spring', stiffness: 300, damping: 16 }}
        />
        <motion.circle
          cx="9.5"
          cy="21"
          r="5.2"
          initial={false}
          animate={{
            x: unlocked ? -0.9 : 0,
            y: unlocked ? 0.8 : 0,
            fill: unlocked ? '#5eead4' : '#ff8a80',
          }}
          transition={{ type: 'spring', stiffness: 300, damping: 16, delay: 0.04 }}
        />
        <motion.circle
          cx="22.5"
          cy="21"
          r="5.2"
          initial={false}
          animate={{
            x: unlocked ? 0.9 : 0,
            y: unlocked ? 0.8 : 0,
            fill: '#7c6df2',
          }}
          transition={{ type: 'spring', stiffness: 300, damping: 16, delay: 0.08 }}
        />
      </svg>
    </motion.div>
  );
}
