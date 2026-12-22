import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  LogOut,
  RefreshCw,
  Send,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import FlowSpaceLogo from './FlowSpaceLogo';
import TiltCard from './TiltCard';

function formatCountdown(msRemaining) {
  const safe = Math.max(0, msRemaining);
  const totalSec = Math.floor(safe / 1000);
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(
    secs
  ).padStart(2, '0')}`;
}

function getInitials(name) {
  return String(name || 'FS')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

export default function AuthenticatedGate({
  session,
  onLogout,
  onRefreshBootstrap,
  refreshing,
}) {
  const [now, setNow] = useState(Date.now());
  const expiresAt = session?.expiresAt || session?.bootstrap?.session?.expiresAt || 0;
  const user = session?.user || session?.bootstrap?.user || {};
  const workspace = session?.bootstrap?.workspace || {};
  const remainingMs = Math.max(0, expiresAt - now);
  const progressPct = Math.min(100, (remainingMs / (6 * 60 * 60 * 1000)) * 100);

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (expiresAt && Date.now() >= expiresAt) {
      onLogout();
    }
  }, [expiresAt, now, onLogout]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96, y: 16 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96, y: -12 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="w-full max-w-[460px] mx-auto"
    >
      <TiltCard maxTilt={3.5}>
        <div className="glass-surface relative overflow-hidden rounded-[26px] border border-mint-500/25 p-7 sm:p-8 shadow-card">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-mint-400 to-iris-400"
          />

          {/* Top badge row */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <FlowSpaceLogo size={38} unlocked />
              <span className="inline-flex items-center gap-1.5 rounded-full border border-mint-400/30 bg-mint-500/10 px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-wider text-mint-300">
                <CheckCircle2 className="h-3 w-3" />
                Session Verified
              </span>
            </div>
            <motion.button
              type="button"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-obsidian-900/80 px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-rose-400/40 hover:text-rose-200"
            >
              <LogOut className="h-3.5 w-3.5" />
              Lock
            </motion.button>
          </div>

          {/* Profile card */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mt-6 flex items-center gap-4 rounded-2xl border border-white/[0.08] bg-obsidian-950/70 p-4"
          >
            {user.avatar && /^https?:\/\//i.test(user.avatar) ? (
              <img
                src={user.avatar}
                alt={user.name}
                className="h-14 w-14 rounded-2xl border border-white/10 object-cover"
              />
            ) : (
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-coral-500 to-iris-500 font-display text-lg font-bold text-white shadow-lg">
                {getInitials(user.name)}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h2 className="truncate font-display text-lg font-bold text-white">
                  {user.name || 'FlowSpace Member'}
                </h2>
                <span className="shrink-0 rounded-full bg-iris-500/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-iris-400">
                  {user.role || 'Member'}
                </span>
              </div>
              <p className="truncate text-xs text-slate-400">{user.email}</p>
              <div className="mt-1.5 flex flex-wrap items-center gap-2 font-mono text-[10px] text-slate-500">
                {user.userId && (
                  <span className="inline-flex items-center gap-1 rounded bg-white/[0.05] px-1.5 py-0.5 text-slate-300">
                    <UserCheck className="h-3 w-3 text-mint-400" />
                    {user.userId}
                  </span>
                )}
                <span className="inline-flex items-center gap-1 rounded bg-white/[0.05] px-1.5 py-0.5 text-slate-300">
                  <Send className="h-3 w-3 text-iris-400" />
                  Telegram: {user.telegramLinked ? 'Linked' : 'Not set'}
                </span>
              </div>
            </div>
          </motion.div>

          {/* Session expiry countdown */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18 }}
            className="mt-4 rounded-2xl border border-white/[0.07] bg-obsidian-950/60 p-4"
          >
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 text-slate-300 font-medium">
                <Clock className="h-3.5 w-3.5 text-mint-400" />
                Token Time Remaining
              </span>
              <span className="font-mono text-sm font-semibold text-mint-300">
                {formatCountdown(remainingMs)}
              </span>
            </div>
            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
              <motion.div
                initial={{ width: '100%' }}
                animate={{ width: `${progressPct}%` }}
                transition={{ duration: 0.5 }}
                className="h-full rounded-full bg-gradient-to-r from-mint-400 to-iris-400"
              />
            </div>
          </motion.div>

          {/* Protected bootstrap response */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="mt-4 rounded-2xl border border-white/[0.07] bg-obsidian-950/60 p-4"
          >
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
                <ShieldCheck className="h-3.5 w-3.5 text-iris-400" />
                getBootstrapData(token)
              </span>
              <button
                type="button"
                onClick={onRefreshBootstrap}
                disabled={refreshing}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-slate-400 transition-colors hover:bg-white/[0.06] hover:text-white disabled:opacity-50"
              >
                <RefreshCw className={`h-3 w-3 ${refreshing ? 'animate-spin' : ''}`} />
                Re-verify
              </button>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              {workspace.message ||
                'Protected workspace payload verified against your active 6-hour session token.'}
            </p>
            {session?.source && (
              <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-md bg-white/[0.05] px-2 py-0.5 font-mono text-[10px] text-slate-300">
                source: {session.source}
              </div>
            )}
          </motion.div>

          {session?.bootstrap?.redirectUrl && (
            <motion.a
              href={session.bootstrap.redirectUrl}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              whileHover={{ scale: 1.015, y: -1 }}
              whileTap={{ scale: 0.98 }}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-coral-500 via-rose-500 to-iris-500 py-3.5 text-sm font-semibold text-white shadow-coralGlow transition-all hover:brightness-110"
            >
              Open FlowSpace
              <ExternalLink className="h-4 w-4" />
            </motion.a>
          )}
        </div>
      </TiltCard>
    </motion.div>
  );
}
