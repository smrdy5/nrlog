import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  Check,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  User,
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

export default function LoginForm({ onSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const [focusedField, setFocusedField] = useState(null);
  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const [errorMsg, setErrorMsg] = useState('');
  const [redirectUrl, setRedirectUrl] = useState('');
  const [shakeKey, setShakeKey] = useState(0);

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

    const cleanUsername = username.trim();
    if (!cleanUsername || !password) {
      triggerError('Please enter both username and password.');
      return;
    }

    setErrorMsg('');
    setStatus('loading');

    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: cleanUsername,
          identifier: cleanUsername,
          password,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data?.ok || !data?.token) {
        triggerError(data?.error || 'Invalid username or password.');
        return;
      }

      setStatus('success');

      if (data.redirectUrl && /^https?:\/\//i.test(data.redirectUrl)) {
        setRedirectUrl(data.redirectUrl);
        try {
          sessionStorage.setItem('flowspace_session_token', data.token);
          sessionStorage.setItem('flowspace_session_exp', String(data.expiresAt || 0));
        } catch {
          // ignore
        }
        onSuccess(data, true);
        window.setTimeout(() => {
          window.location.replace(data.redirectUrl);
        }, 850);
        return;
      }

      window.setTimeout(() => {
        onSuccess(data, false);
      }, 650);
    } catch {
      triggerError('Could not reach the server. Please try again.');
    }
  };

  return (
    <motion.div
      key={shakeKey}
      variants={SHAKE_VARIANTS}
      initial={shakeKey > 0 ? 'shake' : 'idle'}
      animate={shakeKey > 0 ? 'shake' : 'idle'}
      className="relative w-full max-w-[420px] mx-auto"
    >
      <UnlockBurst active={status === 'success'} />

      <TiltCard maxTilt={5}>
        <div className="glass-surface relative overflow-hidden rounded-[26px] border border-white/[0.08] p-7 sm:p-8 shadow-card">
          {/* Top accent line */}
          <div
            aria-hidden="true"
            className={`absolute inset-x-0 top-0 h-[2px] transition-all duration-700 ${
              status === 'success'
                ? 'bg-gradient-to-r from-transparent via-mint-400 to-transparent'
                : 'bg-gradient-to-r from-transparent via-coral-500/80 to-iris-500/70'
            }`}
          />

          {/* Brand header */}
          <div className="flex flex-col items-center text-center">
            <FlowSpaceLogo size={50} unlocked={status === 'success'} />
            <h2 className="mt-4 font-display text-2xl font-bold tracking-tight text-white">
              Welcome back
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Sign in with your FlowSpace account
            </p>
          </div>

          {/* Login Form — Username & Password only */}
          <form onSubmit={handleSubmit} className="mt-7 space-y-4" noValidate>
            {/* Username */}
            <div>
              <label
                htmlFor="username"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Username
              </label>
              <motion.div
                animate={{
                  borderColor:
                    focusedField === 'username'
                      ? 'rgba(240, 106, 106, 0.7)'
                      : 'rgba(255, 255, 255, 0.09)',
                  boxShadow:
                    focusedField === 'username'
                      ? '0 0 0 4px rgba(240, 106, 106, 0.14)'
                      : '0 0 0 0px rgba(240, 106, 106, 0)',
                }}
                transition={{ duration: 0.2 }}
                className="relative flex items-center rounded-xl border bg-obsidian-950/75"
              >
                <User
                  className={`ml-3.5 h-4 w-4 shrink-0 transition-colors ${
                    focusedField === 'username' ? 'text-coral-400' : 'text-slate-500'
                  }`}
                />
                <input
                  id="username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    if (status === 'error') setStatus('idle');
                  }}
                  onFocus={() => setFocusedField('username')}
                  onBlur={() => setFocusedField(null)}
                  disabled={status === 'loading' || status === 'success'}
                  className="w-full bg-transparent px-3 py-3 text-sm text-white placeholder-slate-500 focus:outline-none disabled:opacity-60"
                />
              </motion.div>
            </div>

            {/* Password */}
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
                      CAPS LOCK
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
                    Signing in...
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
                    {redirectUrl ? 'Opening FlowSpace...' : 'Signed In'}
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
                    Sign in
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>

            {/* Fallback redirect link if redirecting */}
            <AnimatePresence>
              {redirectUrl && status === 'success' && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="pt-1 text-center"
                >
                  <a
                    href={redirectUrl}
                    className="inline-flex items-center gap-1.5 text-xs text-mint-300 hover:underline"
                  >
                    Not redirected? Open FlowSpace
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </motion.div>
              )}
            </AnimatePresence>
          </form>

          {/* Subtle footer trust line */}
          <div className="mt-6 flex items-center justify-center gap-1.5 border-t border-white/[0.06] pt-4 text-[11px] text-slate-500">
            <Lock className="h-3 w-3 text-slate-400" />
            <span>Protected session · 6-hour sign-in</span>
          </div>
        </div>
      </TiltCard>
    </motion.div>
  );
}
