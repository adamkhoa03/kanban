import { AvatarGroup } from '@/components/ui/avatar-group';
import { Tooltip } from '@/components/ui/tooltip';

import type { Viewer } from '../useBoardChannel';

// Other people viewing the board (DESIGN 6.3)
export function BoardViewers({ viewers }: { viewers: Viewer[] }) {
  if (viewers.length === 0) return null;

  return (
    <Tooltip
      content={`Also on this board: ${viewers.map((viewer) => viewer.name).join(', ')}`}
    >
      <AvatarGroup
        role="group"
        aria-label="Also on this board"
        people={viewers.map((viewer) => ({
          id: viewer.userId,
          name: viewer.name,
          src: viewer.avatarUrl,
        }))}
        max={3}
        size={24}
        className="mr-2"
      />
    </Tooltip>
  );
}
