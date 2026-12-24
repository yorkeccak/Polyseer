'use client';

import Link from 'next/link';
import { ExternalLink, History, LogOut, Monitor, User } from 'lucide-react';
import { ResearchHistoryList } from '@/components/research/research-history';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ThemeSwitcher } from '@/components/ui/theme-switcher';
import type { useAuthStore } from '@/lib/stores/use-auth-store';

type AuthStore = ReturnType<typeof useAuthStore.getState>;
type Theme = 'light' | 'dark' | 'system';

interface UserMenuProps {
  user: NonNullable<AuthStore['user']>;
  tier: string;
  isValyuUser: boolean;
  theme: Theme;
  onThemeChange: (theme: Theme) => void;
  onShowProfile: () => void;
  signOut: AuthStore['signOut'];
}

/** Account menu in the header for signed-in visitors. */
export default function UserMenu({
  user,
  tier,
  isValyuUser,
  theme,
  onThemeChange,
  onShowProfile,
  signOut,
}: UserMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="gap-2 h-8 bg-gradient-to-br from-purple-500/20 to-pink-500/20 hover:from-purple-500/30 hover:to-pink-500/30 border border-white/20 hover:border-white/30 transition-all text-white/90 hover:text-white drop-shadow-md">
          <Avatar className="h-6 w-6">
            <AvatarImage src={user.user_metadata?.avatar_url} />
            <AvatarFallback className="text-xs">
              {user.email?.[0]?.toUpperCase()}
            </AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-96 max-h-[85vh] overflow-hidden">
        {/* User Info Section */}
        <div className="p-3 border-b">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10">
              <AvatarImage src={user.user_metadata?.avatar_url} />
              <AvatarFallback>
                {user.email?.[0]?.toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium truncate">
                {user.email?.split('@')[0]}
              </div>
              <div className="text-xs text-gray-500 truncate">
                {user.email}
              </div>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="secondary" className="text-xs">
                  {tier}
                </Badge>
                {isValyuUser && user.valyu_organisation_name && (
                  <span className="text-xs text-gray-500 truncate">
                    {user.valyu_organisation_name}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Research History Section */}
        <div className="border-b">
          <DropdownMenuLabel className="flex items-center justify-between gap-2 px-3 py-2">
            <span className="flex items-center gap-2">
              <History className="h-4 w-4" />
              Recent research
            </span>
            <Link href="/history" className="text-xs font-normal text-gray-500 hover:text-gray-900 dark:hover:text-gray-100">
              View all
            </Link>
          </DropdownMenuLabel>
          <div className="max-h-[280px] overflow-y-auto p-2">
            <ResearchHistoryList limit={6} compact appearance="plain" />
          </div>
        </div>

        {/* Menu Actions */}
        <DropdownMenuItem onClick={onShowProfile}>
          <User className="mr-2 h-4 w-4" />
          Profile
        </DropdownMenuItem>

        {/* Valyu Platform link for credit management */}
        {isValyuUser && (
          <DropdownMenuItem asChild>
            <a
              href="https://platform.valyu.ai"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center"
            >
              <ExternalLink className="mr-2 h-4 w-4" />
              Manage Valyu Credits
            </a>
          </DropdownMenuItem>
        )}

        {/* Theme Switcher */}
        <div className="px-2 py-2">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Monitor className="h-4 w-4 text-gray-500" />
              <span className="text-sm font-medium">Theme</span>
            </div>
            <ThemeSwitcher
              value={theme}
              onChange={onThemeChange}
              userId={user.id}
              sessionId={`session_${Date.now()}`}
              tier={tier}
              className="ml-auto"
            />
          </div>
        </div>

        <DropdownMenuSeparator />

        <DropdownMenuItem onClick={async () => {
          console.log('[Header] Sign out button clicked')
          try {
            const result = await signOut()
            console.log('[Header] Sign out result:', result)
            if (result?.error) {
              console.error('[Header] Sign out error:', result.error)
            } else {
              console.log('[Header] Sign out successful')
            }
          } catch (error) {
            console.error('[Header] Sign out exception:', error)
          }
        }}>
          <LogOut className="mr-2 h-4 w-4" />
          Sign Out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
