import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  Check,
  ChevronDown,
  Eye,
  EyeOff,
  Hash,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  Shield,
} from 'lucide-react';
import FlowSpaceLogo from './FlowSpaceLogo';
import TiltCard from './TiltCard';
import UnlockBurst from './UnlockBurst';

const SHAKE_VARIANTS = {
  idle: { x: 0 },
  shake: {
    x: [0, -10, 10, -7, 7, -3, 3, 0],
    transition: { duration: 0.48, ease: 'easeInOut' },
  },
};

const MODES = [
  { id: 'email', label: 'Work Email', icon: Mail, placeholder: 'you@company.com' },
  { id: 'userid', label: 'User ID', icon: Hash, placeholder: 'USR-001' },
];

export default function LoginForm({ onSuccess }) {
  const [mode, setMode] = useState('email');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const [focusedField, setFocusedField] = useState(null);
  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const [errorMsg, setErrorMsg] = useState('');
  const [shakeKey, setShakeKey] = useState(0);
  const [showSchema, setShowSchema] = useState(false);

  const activeMode = MODES.find((m) => m.id === mode) || MODES[0];
  const ModeIcon = activeMode.icon;

  const handlePasswordKey = (e) => {
    if (typeof e.getModifierState === 'function') {
      setCapsLock(e.getModifierState('CapsLock'));
    }
  };

  const triggerError = (msg) => {
    setErrorMsg(msg);
    setStatus('error');
    setShakeKey((k) => k + 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (status === 'loading' || status === 'success') return;

    const cleanId = identifier.trim();
    if (!cleanId || !password) {
      triggerError('Enter both your account identifier and password.');
      return;
    }

    setErrorMsg('');
    setStatus('loading');

    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: cleanId, password }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data?.ok || !data?.token) {
        triggerError(data?.error || 'Invalid credentials or inactive account.');
        return;
      }

      setStatus('success');
      // Let the unlock animation play before switching into the workspace view
      window.setTimeout(() => {
        onSuccess(data);
      }, 650);
    } catch {
      triggerError('Could not reach the authentication server. Please try again.');
    }
  };

  return (
    <motion.div
      key={shakeKey}
      variants={SHAKE_VARIANTS}
      initial={shakeKey > 0 ? 'shake' : 'idle'}
      animate={shakeKey > 0 ? 'shake' : 'idle'}
      className="relative w-full max-w-[440px] mx-auto"
    >
      <UnlockBurst active={status === 'success'} />

      <TiltCard maxTilt={4.5}>
        <div className="glass-surface relative overflow-hidden rounded-[26px] border border-white/[0.08] p-7 sm:p-8 shadow-card">
          {/* Top coral-to-iris accent line */}
          <div
            aria-hidden="true"
            className={`absolute inset-x-0 top-0 h-[2px] transition-all duration-700 ${
              status === 'success'
                ? 'bg-gradient-to-r from-transparent via-mint-400 to-transparent'
                : 'bg-gradient-to-r from-transparent via-coral-500/80 to-iris-500/70'
            }`}
          />

          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <FlowSpaceLogo size={40} unlocked={status === 'success'} />
              <div>
                <h2 className="font-display text-lg font-bold tracking-tight text-white">
                  Sign in to FlowSpace
                </h2>
                <p className="text-xs text-slate-400">
                  Authorized team members only
                </p>
              </div>
            </div>
            <motion.span
              animate={{
                borderColor:
                  status === 'success'
                    ? 'rgba(45, 212, 191, 0.35)'
                    : 'rgba(255, 255, 255, 0.1)',
                color: status === 'success' ? '#5eead4' : '#94a3b8',
              }}
              className="inline-flex items-center gap-1 rounded-full border bg-obsidian-950/60 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider"
            >
              <Lock className="h-3 w-3" />
              {status === 'success' ? 'Verified' : 'Gate'}
            </motion.span>
          </div>

          {/* Animated segmented mode toggle */}
          <div className="relative mt-6 grid grid-cols-2 rounded-xl border border-white/[0.07] bg-obsidian-950/80 p-1">
            {MODES.map((item) => {
              const isActive = mode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setMode(item.id);
                    setErrorMsg('');
                  }}
                  className={`relative z-10 flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition-colors ${
                    isActive ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="loginModePill"
                      transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                      className="absolute inset-0 -z-10 rounded-lg border border-white/10 bg-obsidian-800 shadow-sm"
                    />
                  )}
                  <item.icon className="h-3.5 w-3.5" />
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
            {/* Identifier field */}
            <div>
              <label
                htmlFor="identifier"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                {activeMode.label}
              </label>
              <motion.div
                animate={{
                  borderColor:
                    focusedField === 'identifier'
                      ? 'rgba(240, 106, 106, 0.7)'
                      : 'rgba(255, 255, 255, 0.09)',
                  boxShadow:
                    focusedField === 'identifier'
                      ? '0 0 0 4px rgba(240, 106, 106, 0.14)'
                      : '0 0 0 0px rgba(240, 106, 106, 0)',
                }}
                transition={{ duration: 0.2 }}
                className="relative flex items-center rounded-xl border bg-obsidian-950/75"
              >
                <ModeIcon
                  className={`ml-3.5 h-4 w-4 shrink-0 transition-colors ${
                    focusedField === 'identifier' ? 'text-coral-400' : 'text-slate-500'
                  }`}
                />
                <input
                  id="identifier"
                  name="identifier"
                  type={mode === 'email' ? 'email' : 'text'}
                  autoComplete={mode === 'email' ? 'username email' : 'username'}
                  placeholder={activeMode.placeholder}
                  value={identifier}
                  onChange={(e) => {
                    setIdentifier(e.target.value);
                    if (status === 'error') setStatus('idle');
                  }}
                  onFocus={() => setFocusedField('identifier')}
                  onBlur={() => setFocusedField(null)}
                  disabled={status === 'loading' || status === 'success'}
                  className="w-full bg-transparent px-3 py-3 text-sm text-white placeholder-slate-500 focus:outline-none disabled:opacity-60"
                />
              </motion.div>
            </div>

            {/* Password field */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="text-xs font-medium text-slate-300"
                >
                  Password
                </label>
                <AnimatePresence>
                  {capsLock && (
                    <motion.span
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      className="rounded-md border border-amber-400/30 bg-amber-400/10 px-1.5 py-0.5 font-mono text-[10px] text-amber-300"
                    >
                      CAPS LOCK ON
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
              <motion.div
                animate={{
                  borderColor:
                    focusedField === 'password'
                      ? 'rgba(240, 106, 106, 0.7)'
                      : 'rgba(255, 255, 255, 0.09)',
                  boxShadow:
                    focusedField === 'password'
                      ? '0 0 0 4px rgba(240, 106, 106, 0.14)'
                      : '0 0 0 0px rgba(240, 106, 106, 0)',
                }}
                transition={{ duration: 0.2 }}
                className="relative flex items-center rounded-xl border bg-obsidian-950/75"
              >
                <KeyRound
                  className={`ml-3.5 h-4 w-4 shrink-0 transition-colors ${
                    focusedField === 'password' ? 'text-coral-400' : 'text-slate-500'
                  }`}
                />
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (status === 'error') setStatus('idle');
                  }}
                  onKeyUp={handlePasswordKey}
                  onKeyDown={handlePasswordKey}
                  onFocus={() => setFocusedField('password')}
                  onBlur={() => {
                    setFocusedField(null);
                    setCapsLock(false);
                  }}
                  disabled={status === 'loading' || status === 'success'}
                  className="w-full bg-transparent px-3 py-3 text-sm text-white placeholder-slate-500 focus:outline-none disabled:opacity-60"
                />
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.88 }}
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="mr-2 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white/[0.06] hover:text-slate-200"
                >
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={showPassword ? 'hide' : 'show'}
                      initial={{ opacity: 0, rotate: -30, scale: 0.7 }}
                      animate={{ opacity: 1, rotate: 0, scale: 1 }}
                      exit={{ opacity: 0, rotate: 30, scale: 0.7 }}
                      transition={{ duration: 0.16 }}
                      className="block"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </motion.span>
                  </AnimatePresence>
                </motion.button>
              </motion.div>
            </div>

            {/* Inline error banner */}
            <AnimatePresence initial={false}>
              {errorMsg && (
                <motion.div
                  initial={{ opacity: 0, height: 0, y: -6 }}
                  animate={{ opacity: 1, height: 'auto', y: 0 }}
                  exit={{ opacity: 0, height: 0, y: -6 }}
                  transition={{ duration: 0.22 }}
                  role="alert"
                  className="overflow-hidden"
                >
                  <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                    <span className="leading-relaxed">{errorMsg}</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Primary CTA Button */}
            <motion.button
              type="submit"
              disabled={status === 'loading' || status === 'success'}
              whileHover={status === 'idle' || status === 'error' ? { scale: 1.015, y: -1 } : {}}
              whileTap={status === 'idle' || status === 'error' ? { scale: 0.98 } : {}}
              className={`group relative mt-2 flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl py-3.5 text-sm font-semibold text-white transition-all duration-300 ${
                status === 'success'
                  ? 'bg-gradient-to-r from-mint-500 to-emerald-400 text-obsidian-950 shadow-lg shadow-mint-500/25'
                  : 'bg-gradient-to-r from-coral-500 via-rose-500 to-iris-500 shadow-coralGlow hover:brightness-110'
              } disabled:cursor-not-allowed`}
            >
              {/* Animated sheen sweep */}
              {status !== 'success' && (
                <motion.span
                  aria-hidden="true"
                  initial={{ x: '-120%' }}
                  animate={{ x: ['130%', '-120%'] }}
                  transition={{
                    duration: 4.5,
                    repeat: Infinity,
                    repeatDelay: 3,
                    ease: 'easeInOut',
                  }}
                  className="pointer-events-none absolute inset-y-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent"
                />
              )}

              <AnimatePresence mode="wait" initial={false}>
                {status === 'loading' && (
                  <motion.span
                    key="loading"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="flex items-center gap-2"
                  >
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Verifying credentials...
                  </motion.span>
                )}
                {status === 'success' && (
                  <motion.span
                    key="success"
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center gap-2 font-bold text-obsidian-950"
                  >
                    <Check className="h-4 w-4 stroke-[3]" />
                    Access Granted
                  </motion.span>
                )}
                {(status === 'idle' || status === 'error') && (
                  <motion.span
                    key="idle"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="flex items-center gap-2"
                  >
                    Unlock Workspace
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          </form>

          {/* Footer metadata & collapsible schema note */}
          <div className="mt-6 border-t border-white/[0.06] pt-4">
            <button
              type="button"
              onClick={() => setShowSchema((s) => !s)}
              className="flex w-full items-center justify-between text-xs text-slate-400 transition-colors hover:text-slate-200"
            >
              <span className="flex items-center gap-1.5">
                <Shield className="h-3.5 w-3.5 text-iris-400" />
                How FlowSpace login works
              </span>
              <motion.span
                animate={{ rotate: showSchema ? 180 : 0 }}
                transition={{ duration: 0.2 }}
              >
                <ChevronDown className="h-3.5 w-3.5" />
              </motion.span>
            </button>

            <AnimatePresence initial={false}>
              {showSchema && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.24 }}
                  className="overflow-hidden"
                >
                  <div className="mt-3 space-y-2 rounded-xl border border-white/[0.06] bg-obsidian-950/70 p-3 text-[11px] leading-relaxed text-slate-400">
                    <p>
                      Server validates credentials against your{' '}
                      <span className="font-mono text-coral-400">USERS</span> tab
                      (or optional <span className="font-mono text-slate-300">ADMIN_EMAIL</span>{' '}
                      env var) and issues a{' '}
                      <span className="text-slate-200 font-medium">6-hour session token</span>.
                    </p>
                    <div className="flex flex-wrap gap-1 pt-0.5 font-mono text-[10px] text-slate-300">
                      {['UserID', 'Name', 'Email', 'Role', 'Avatar', 'TelegramChatId', 'Password'].map(
                        (col) => (
                          <span
                            key={col}
                            className="rounded border border-white/10 bg-obsidian-900 px-1.5 py-0.5"
                          >
                            {col}
                          </span>
                        )
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </TiltCard>
    </motion.div>
  );
}
