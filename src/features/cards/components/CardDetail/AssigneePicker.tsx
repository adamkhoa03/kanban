import { Avatar } from '@/components/ui/avatar';
import { Checkbox } from '@/components/ui/checkbox';
import type { BoardMember } from '@/features/members';

type AssigneePickerProps = {
  members: BoardMember[];
  selectedIds: Set<string>;
  onToggle: (member: BoardMember, on: boolean) => void;
};

// Inside the Assignees popover: everyone on the board, ticked when assigned
export function AssigneePicker({
  members,
  selectedIds,
  onToggle,
}: AssigneePickerProps) {
  return (
    <div className="flex flex-col gap-1">
      {members.map((member) => {
        const name = member.profile?.displayName ?? 'Member';
        return (
          <label
            key={member.userId}
            className="flex cursor-pointer items-center gap-2 rounded-md px-1 py-1 text-base hover:bg-gray-3"
          >
            <Checkbox
              checked={selectedIds.has(member.userId)}
              onCheckedChange={(checked) => onToggle(member, checked === true)}
            />
            <Avatar name={name} src={member.profile?.avatarUrl} size={20} />
            <span className="truncate">{name}</span>
          </label>
        );
      })}
    </div>
  );
}
