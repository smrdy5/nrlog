import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import AmbientBackground from './components/AmbientBackground';
import AuthenticatedGate from './components/AuthenticatedGate';
import LoginForm from './components/LoginForm';
import WorkspaceRail from './components/WorkspaceRail';

const STORAGE_TOKEN_KEY = 'flowspace_session_token';
const STORAGE_EXP_KEY = 'flowspace_session_exp';

export default function App() {
  const [booting, setBooting] = useState(true);
  const [session, setSession] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const clearSessionStorage = useCallback(() => {
    try {
      sessionStorage.removeItem(STORAGE_TOKEN_KEY);
      sessionStorage.removeItem(STORAGE_EXP_KEY);
    } catch {
      // ignore storage errors
    }
  }, []);

  const fetchBootstrap = useCallback(
    async (token) => {
      const res = await fetch('/api/bootstrap', {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!res.ok) {
        clearSessionStorage();
        return null;
      }
      const data = await res.json().catch(() => null);
      if (!data?.ok) {
        clearSessionStorage();
        return null;
      }
      return data;
    },
    [clearSessionStorage]
  );

  // Check existing sessionStorage token on load — never renders workspace data unless verified
  useEffect(() => {
    let active = true;
    async function restoreSession() {
      try {
        const token = sessionStorage.getItem(STORAGE_TOKEN_KEY);
        const expRaw = Number(sessionStorage.getItem(STORAGE_EXP_KEY) || 0);
        if (!token || (expRaw && Date.now() > expRaw)) {
          clearSessionStorage();
          return;
        }
        const bootstrap = await fetchBootstrap(token);
        if (active && bootstrap) {
          setSession({
            token,
            expiresAt: bootstrap.session?.expiresAt || expRaw,
            user: bootstrap.user,
            source: bootstrap.source,
            bootstrap,
          });
        }
      } finally {
        if (active) setBooting(false);
      }
    }
    restoreSession();
    return () => {
      active = false;
    };
  }, [clearSessionStorage, fetchBootstrap]);

  const handleLoginSuccess = async (loginData) => {
    try {
      sessionStorage.setItem(STORAGE_TOKEN_KEY, loginData.token);
      sessionStorage.setItem(STORAGE_EXP_KEY, String(loginData.expiresAt || 0));
    } catch {
      // ignore
    }
    const bootstrap = await fetchBootstrap(loginData.token);
    setSession({
      token: loginData.token,
      expiresAt: loginData.expiresAt || bootstrap?.session?.expiresAt,
      user: bootstrap?.user || loginData.user,
      source: bootstrap?.source || loginData.source,
      bootstrap,
    });
  };

  const handleRefreshBootstrap = async () => {
    if (!session?.token) return;
    setRefreshing(true);
    try {
      const bootstrap = await fetchBootstrap(session.token);
      if (!bootstrap) {
        setSession(null);
        return;
      }
      setSession((prev) => ({
        ...prev,
        expiresAt: bootstrap.session?.expiresAt || prev.expiresAt,
        user: bootstrap.user || prev.user,
        source: bootstrap.source || prev.source,
        bootstrap,
      }));
    } finally {
      setRefreshing(false);
    }
  };

  const handleLogout = useCallback(async () => {
    const token = session?.token;
    clearSessionStorage();
    setSession(null);
    if (token) {
      fetch('/api/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }
  }, [clearSessionStorage, session]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative flex min-h-screen flex-col justify-center overflow-hidden px-5 py-10 sm:px-8">
        <AmbientBackground unlocked={Boolean(session)} />

        <main className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-10 lg:grid-cols-[1.08fr_0.92fr]">
          <WorkspaceRail unlocked={Boolean(session)} user={session?.user} />

          <div className="flex w-full items-center justify-center">
            <AnimatePresence mode="wait">
              {booting ? (
                <motion.div
                  key="booting"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center gap-3 text-slate-400"
                >
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1.4, repeat: Infinity, ease: 'linear' }}
                    className="h-9 w-9 rounded-full border-2 border-white/10 border-t-coral-400"
                  />
                  <span className="font-mono text-xs tracking-wider uppercase">
                    Checking session gate...
                  </span>
                </motion.div>
              ) : session ? (
                <AuthenticatedGate
                  key="authenticated"
                  session={session}
                  onLogout={handleLogout}
                  onRefreshBootstrap={handleRefreshBootstrap}
                  refreshing={refreshing}
                />
              ) : (
                <motion.div
                  key="login"
                  initial={{ opacity: 0, y: 20, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -16, scale: 0.97 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className="w-full"
                >
                  <LoginForm onSuccess={handleLoginSuccess} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </main>
      </div>
    </MotionConfig>
  );
}
