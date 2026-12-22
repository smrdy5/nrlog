import { motion } from 'framer-motion';
import {
  Bell,
  CalendarRange,
  CheckCircle2,
  Circle,
  KanbanSquare,
  Sparkles,
} from 'lucide-react';
import FlowSpaceLogo from './FlowSpaceLogo';

const PREVIEW_TASKS = [
  {
    id: 1,
    title: 'Q4 product launch checklist',
    tag: 'Sprint',
    tagClass: 'bg-coral-500/15 text-coral-400 border-coral-500/25',
    done: true,
    owner: 'AL',
    ownerBg: 'from-coral-500 to-rose-400',
  },
  {
    id: 2,
    title: 'Review design handoff & QA notes',
    tag: 'In Progress',
    tagClass: 'bg-iris-500/15 text-iris-400 border-iris-500/25',
    done: false,
    owner: 'MK',
    ownerBg: 'from-iris-500 to-indigo-400',
  },
  {
    id: 3,
    title: 'Weekly team sync & blockers',
    tag: 'Upcoming',
    tagClass: 'bg-amber-400/15 text-amber-300 border-amber-400/25',
    done: false,
    owner: 'SN',
    ownerBg: 'from-amber-400 to-orange-400',
  },
];

const FEATURES = [
  { icon: KanbanSquare, label: 'Project Boards' },
  { icon: CalendarRange, label: 'Live Timelines' },
  { icon: Bell, label: 'Instant Updates' },
];

export default function WorkspaceRail({ unlocked = false }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="hidden lg:flex flex-col justify-between pr-8"
    >
      <div>
        {/* Brand header */}
        <div className="flex items-center gap-3.5">
          <FlowSpaceLogo size={46} unlocked={unlocked} />
          <div>
            <div className="font-display text-xl font-bold tracking-tight text-white">
              FlowSpace
            </div>
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <motion.span
                animate={{
                  scale: [1, 1.35, 1],
                  backgroundColor: unlocked ? '#2dd4bf' : '#f06a6a',
                }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                className="inline-block h-1.5 w-1.5 rounded-full"
              />
              {unlocked ? 'Access verified' : 'Team Workspace'}
            </div>
          </div>
        </div>

        {/* Hero headline */}
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.1 }}
          className="mt-9 font-display text-4xl xl:text-[2.85rem] font-bold leading-[1.1] tracking-tight text-white"
        >
          Keep every project
          <br />
          <span
            className={`bg-clip-text text-transparent transition-all duration-700 ${
              unlocked
                ? 'bg-gradient-to-r from-mint-400 via-teal-200 to-iris-400'
                : 'bg-gradient-to-r from-coral-400 via-rose-300 to-iris-400'
            }`}
          >
            moving in flow.
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.18 }}
          className="mt-4 max-w-md text-[15px] leading-relaxed text-slate-400"
        >
          One calm command deck for your team&apos;s tasks, milestones, and daily
          progress — sign in to jump straight into your workspace.
        </motion.p>

        {/* Animated preview card (illustrative UI only, zero real data) */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="relative mt-9 max-w-[460px]"
        >
          {/* Floating badge */}
          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -right-4 -top-4 z-20 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-obsidian-850/95 px-3 py-1.5 text-[11px] font-medium text-slate-200 shadow-xl backdrop-blur-md"
          >
            <Sparkles className="h-3.5 w-3.5 text-coral-400" />
            Live workspace preview
          </motion.div>

          <div className="glass-surface overflow-hidden rounded-2xl border border-white/[0.08] p-5 shadow-card">
            <div className="flex items-center justify-between border-b border-white/[0.06] pb-3.5">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-coral-500/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-mint-400/80" />
                <span className="ml-2 text-xs font-medium text-slate-300">
                  Team Sprint Board
                </span>
              </div>
              <span className="font-mono text-[10px] text-slate-500">
                72% complete
              </span>
            </div>

            {/* Animated progress bar */}
            <div className="mt-3.5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
              <motion.div
                initial={{ width: '0%' }}
                animate={{ width: unlocked ? '100%' : '72%' }}
                transition={{ duration: 1.1, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className={`h-full rounded-full transition-colors duration-700 ${
                  unlocked
                    ? 'bg-gradient-to-r from-mint-400 to-iris-400'
                    : 'bg-gradient-to-r from-coral-500 via-rose-400 to-iris-500'
                }`}
              />
            </div>

            {/* Preview task rows */}
            <div className="mt-4 space-y-2.5">
              {PREVIEW_TASKS.map((task, idx) => (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.42 + idx * 0.09, duration: 0.45 }}
                  whileHover={{ x: 5, backgroundColor: 'rgba(255, 255, 255, 0.045)' }}
                  className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.05] bg-obsidian-950/60 px-3 py-2.5 transition-colors"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    {task.done || unlocked ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-mint-400" />
                    ) : (
                      <Circle className="h-4 w-4 shrink-0 text-slate-500" />
                    )}
                    <span
                      className={`truncate text-xs font-medium ${
                        task.done
                          ? 'text-slate-400 line-through decoration-slate-600'
                          : 'text-slate-200'
                      }`}
                    >
                      {task.title}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${task.tagClass}`}
                    >
                      {task.tag}
                    </span>
                    <span
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br ${task.ownerBg} text-[9px] font-bold text-white`}
                    >
                      {task.owner}
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Bottom feature strip */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.65 }}
        className="mt-9 flex flex-wrap items-center gap-6"
      >
        {FEATURES.map(({ icon: Icon, label }) => (
          <div key={label} className="flex items-center gap-2 text-xs text-slate-400">
            <Icon className="h-4 w-4 text-coral-400/90" />
            <span>{label}</span>
          </div>
        ))}
      </motion.div>
    </motion.div>
  );
}
