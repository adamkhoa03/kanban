import { LogOut } from 'lucide-react';

import { Avatar } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Tooltip } from '@/components/ui/tooltip';

import { useProfile } from '../hooks/useProfile';
import { useSession } from '../hooks/useSession';
import { useSignOut } from '../hooks/useSignOut';

// The avatar in the header: who is signed in, and the way out
export function UserMenu() {
  const { user } = useSession();
  const { data: profile } = useProfile(user.id);
  const signOut = useSignOut();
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
        <DropdownMenuItem onSelect={() => signOut.mutate()}>
          <LogOut />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
