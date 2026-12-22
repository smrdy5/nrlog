import { motion } from 'framer-motion';
import {
  CheckCircle2,
  Clock,
  Database,
  Lock,
  ShieldCheck,
  Unlock,
} from 'lucide-react';
import FlowSpaceLogo from './FlowSpaceLogo';

const GATE_STEPS = [
  {
    id: 'users',
    icon: Database,
    title: 'USERS Directory Gate',
    detail: 'Validates against Email / UserID & Password on the server only.',
    tag: 'USERS tab',
  },
  {
    id: 'token',
    icon: Clock,
    title: '6-Hour Session Token',
    detail: 'Issued on sign-in, stored in sessionStorage, verified per request.',
    tag: '6h TTL',
  },
  {
    id: 'bootstrap',
    icon: ShieldCheck,
    title: 'Zero Data Leak Bootstrap',
    detail: 'getBootstrapData(token) rejects any call without a valid token.',
    tag: 'Protected',
  },
];

export default function WorkspaceRail({ unlocked = false, user = null }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="hidden lg:flex flex-col justify-between pr-8"
    >
      {/* Top brand lockup */}
      <div>
        <div className="flex items-center gap-3.5">
          <FlowSpaceLogo size={46} unlocked={unlocked} />
          <div>
            <div className="font-display text-xl font-bold tracking-tight text-white">
              FlowSpace
            </div>
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <motion.span
                animate={{
                  backgroundColor: unlocked ? '#2dd4bf' : '#f06a6a',
                }}
                className="inline-block h-1.5 w-1.5 rounded-full"
              />
              {unlocked ? 'Workspace Unlocked' : 'Protected Login Gate'}
            </div>
          </div>
        </div>

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.12 }}
          className="mt-10 font-display text-4xl xl:text-[2.75rem] font-bold leading-[1.12] tracking-tight text-white"
        >
          Your workspace,
          <br />
          <span
            className={`bg-clip-text text-transparent transition-all duration-700 ${
              unlocked
                ? 'bg-gradient-to-r from-mint-400 via-teal-200 to-iris-400'
                : 'bg-gradient-to-r from-coral-400 via-rose-300 to-iris-400'
            }`}
          >
            {unlocked ? 'now verified.' : 'sealed until sign-in.'}
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.2 }}
          className="mt-4 max-w-md text-[15px] leading-relaxed text-slate-400"
        >
          {unlocked && user
            ? `Signed in as ${user.name} (${user.role}). Every bootstrap call is now authenticated with your 6-hour session token.`
            : 'No project tasks, team rosters, or bootstrap payloads leave the server until your credentials are verified.'}
        </motion.p>

        {/* Interactive security architecture cards */}
        <div className="mt-10 space-y-3.5 max-w-md">
          {GATE_STEPS.map((step, idx) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.55,
                  delay: 0.28 + idx * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                whileHover={{ x: 6, scale: 1.01 }}
                className={`group relative overflow-hidden rounded-2xl border p-4 transition-colors duration-500 ${
                  unlocked
                    ? 'border-mint-500/25 bg-mint-500/[0.04]'
                    : 'border-white/[0.07] bg-obsidian-900/60 hover:border-coral-500/30'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-colors duration-500 ${
                      unlocked
                        ? 'border-mint-400/30 bg-mint-500/10 text-mint-400'
                        : 'border-white/10 bg-obsidian-800 text-coral-400 group-hover:border-coral-400/30'
                    }`}
                  >
                    {unlocked ? (
                      <CheckCircle2 className="h-[18px] w-[18px]" />
                    ) : (
                      <Icon className="h-[18px] w-[18px]" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-100">
                        {step.title}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider transition-colors ${
                          unlocked
                            ? 'bg-mint-500/15 text-mint-300'
                            : 'bg-white/[0.06] text-slate-400'
                        }`}
                      >
                        {unlocked ? 'Active' : step.tag}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-400">
                      {step.detail}
                    </p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Bottom live gate indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="mt-10 flex items-center gap-3 text-xs text-slate-500"
      >
        <div
          className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-[11px] transition-colors ${
            unlocked
              ? 'border-mint-500/30 bg-mint-500/10 text-mint-300'
              : 'border-white/10 bg-obsidian-900/70 text-slate-400'
          }`}
        >
          {unlocked ? (
            <>
              <Unlock className="h-3.5 w-3.5" />
              GATE_STATUS: OPEN
            </>
          ) : (
            <>
              <Lock className="h-3.5 w-3.5 text-coral-400" />
              GATE_STATUS: LOCKED
            </>
          )}
        </div>
        <span>Zero credentials exposed to client bundle</span>
      </motion.div>
    </motion.div>
  );
}
