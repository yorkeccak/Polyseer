'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/lib/stores/use-auth-store';
import { AuthModal } from '@/components/auth-modal';
import { History } from 'lucide-react';

// Only signed-in visitors see the menu, so its code loads when it first renders.
const UserMenu = dynamic(() => import('@/components/user-menu'), {
  ssr: false,
  loading: () => <div className='h-8 w-12' aria-hidden='true' />,
});

export default function Header() {
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [currentTheme, setCurrentTheme] = useState<'light' | 'dark' | 'system'>('light');

  const pathname = usePathname();
  const isAnalysisPage = pathname.startsWith('/research/') || pathname === '/history';
  const user = useAuthStore((state) => state.user);
  const signOut = useAuthStore((state) => state.signOut);

  // User is a Valyu user if they have valyu_sub
  const isValyuUser = !!user?.valyu_sub;
  const isSelfHosted = process.env.NEXT_PUBLIC_APP_MODE === 'self-hosted';

  const tier = isValyuUser ? 'Valyu' : 'Sign in';

  useEffect(() => {
    setMounted(true);

    // Initialize theme from localStorage or default to light
    if (typeof window !== 'undefined') {
      const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' | 'system' | null;
      const themeToApply = savedTheme || 'light';
      setCurrentTheme(themeToApply);

      // Apply the theme class immediately
      const root = window.document.documentElement;
      root.classList.remove('light', 'dark');

      if (themeToApply === 'system') {
        const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        root.classList.add(systemTheme);
      } else {
        root.classList.add(themeToApply);
      }
    }
  }, []);

  // Save theme changes to localStorage
  useEffect(() => {
    if (mounted && typeof window !== 'undefined') {
      localStorage.setItem('theme', currentTheme);
    }
  }, [currentTheme, mounted]);

  return (
    <header className='absolute top-0 left-0 right-0 z-50 w-full'>
      {/* Glass background for analysis page */}
      {isAnalysisPage && (
        <div className='absolute inset-0 bg-black/30 backdrop-blur-md'></div>
      )}

      <div className='relative w-full px-2 md:px-4'>
        <div className='flex h-14 items-center justify-between'>
          <div className="flex items-center gap-3">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.3, ease: 'easeOut' }}
            >
              <Link href='/' className='inline-block pt-2'>
                <Image
                  src='/logos/polyseer.webp'
                  alt='Polyseer'
                  width={96}
                  height={96}
                  className={`h-24 w-auto drop-shadow-md ${isAnalysisPage ? 'brightness-0 invert' : 'dark:brightness-0 dark:invert'}`}
                  preload
                />
              </Link>
            </motion.div>

            {/* Valyu sign-in banner - only for non-authenticated users */}
            {mounted && !user && !isSelfHosted && (
              <motion.button
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.5 }}
                onClick={() => setAuthModalOpen(true)}
                className="hidden md:flex items-center gap-2 text-xs bg-white/10 hover:bg-white/20 backdrop-blur-sm px-3 py-1.5 rounded-full border border-white/20 transition-all"
              >
                <span className="text-white/70">Sign in with Valyu</span>
                <span className="text-green-400 font-medium">$10 free</span>
              </motion.button>
            )}
          </div>

          {/* Center title for analysis page */}
          {isAnalysisPage && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className='absolute left-1/2 transform -translate-x-1/2'
            >
              <h1 className='text-lg md:text-2xl font-bold text-white font-[family-name:var(--font-space)] drop-shadow-md'>
                {pathname === '/history' ? 'Research History' : 'Deep Research'}
              </h1>
            </motion.div>
          )}

          <motion.nav
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.4, ease: 'easeOut' }}
            className='flex items-center gap-0.5 md:gap-1'
          >

            {mounted && (user || isSelfHosted) && (
              <Link
                href="/history"
                className="hidden sm:inline-flex items-center gap-1.5 h-8 px-3 mr-1 rounded-md text-sm text-white/90 hover:text-white hover:bg-white/10 drop-shadow-md transition-colors"
              >
                <History className="h-4 w-4" />
                History
              </Link>
            )}

            {mounted && user ? (
              <UserMenu
                user={user}
                tier={tier}
                isValyuUser={isValyuUser}
                theme={currentTheme}
                onThemeChange={setCurrentTheme}
                onShowProfile={() => setShowSettings(true)}
                signOut={signOut}
              />
            ) : mounted && !isSelfHosted ? (
              <Button
                variant='ghost'
                size='sm'
                className='text-white/90 hover:text-white hover:bg-white/10 drop-shadow-md text-base px-3 py-1.5'
                onClick={() => {
                  setAuthModalOpen(true);
                  // Track signup button click
                  if (typeof window !== 'undefined') {
                    import('@vercel/analytics').then(({ track }) => {
                      track('Sign In Button Clicked', { location: 'header' });
                    });
                  }
                }}
              >
                Sign in
              </Button>
            ) : null}

            {/* Profile Settings Modal */}
            {showSettings && (
              <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowSettings(false)}>
                <div className="bg-white dark:bg-gray-900 rounded-lg p-6 w-full max-w-md mx-4" onClick={e => e.stopPropagation()}>
                  <h3 className="text-lg font-semibold mb-4">Profile Settings</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium">Email</label>
                      <div className="text-sm text-gray-600">{user?.email}</div>
                    </div>
                    <div>
                      <label className="text-sm font-medium">User ID</label>
                      <div className="text-xs font-mono text-gray-600">{user?.id}</div>
                    </div>
                    {isValyuUser && (
                      <>
                        <div>
                          <label className="text-sm font-medium">Valyu Organization</label>
                          <div className="text-sm text-gray-600">{user?.valyu_organisation_name || 'N/A'}</div>
                        </div>
                        <div className="pt-2">
                          <a
                            href="https://platform.valyu.ai"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-purple-600 hover:text-purple-700 underline"
                          >
                            Manage credits on Valyu Platform
                          </a>
                        </div>
                      </>
                    )}
                  </div>
                  <Button variant="outline" onClick={() => setShowSettings(false)} className="w-full mt-4">Close</Button>
                </div>
              </div>
            )}
          </motion.nav>
        </div>
      </div>

      <AuthModal
        open={authModalOpen}
        onOpenChange={setAuthModalOpen}
      />
    </header>
  );
}
