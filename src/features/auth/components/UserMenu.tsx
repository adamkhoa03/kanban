import { LogOut, Monitor, Moon, Sun } from 'lucide-react';

import { Avatar } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Tooltip } from '@/components/ui/tooltip';
import { setTheme, useTheme, type Theme } from '@/lib/theme';

import { useProfile } from '../hooks/useProfile';
import { useSession } from '../hooks/useSession';
import { useSignOut } from '../hooks/useSignOut';

// The avatar in the header: who is signed in, the theme, and the way out
export function UserMenu() {
  const { user } = useSession();
  const { data: profile } = useProfile(user.id);
  const signOut = useSignOut();
  const theme = useTheme();
  // Same fallback the database trigger uses for a brand new profile
  const name = profile?.displayName ?? user.email?.split('@')[0] ?? 'Account';

  return (
    <DropdownMenu>
      <Tooltip content="Account">
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label="Account"
            className="focus-ring flex rounded-full"
          >
            <Avatar name={name} src={profile?.avatarUrl} size={24} />
          </button>
        </DropdownMenuTrigger>
      </Tooltip>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="flex flex-col gap-0.5">
          <span className="truncate text-base font-medium text-text">
            {name}
          </span>
          <span className="truncate">{user.email}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuLabel>Theme</DropdownMenuLabel>
        <DropdownMenuRadioGroup
          value={theme}
          onValueChange={(value) => setTheme(value as Theme)}
        >
          <DropdownMenuRadioItem value="light">
            <Sun />
            Light
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="dark">
            <Moon />
            Dark
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="system">
            <Monitor />
            System
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => signOut.mutate()}>
          <LogOut />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
