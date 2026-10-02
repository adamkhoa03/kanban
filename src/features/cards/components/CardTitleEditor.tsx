import { Textarea } from '@/components/ui/textarea';
import type { InlineEdit } from '@/hooks/useInlineEdit';

import { cardFrame } from './card-frame';

// The card while its title is being edited in place
export function CardTitleEditor({ edit }: { edit: InlineEdit }) {
  return (
    <div className={cardFrame({ state: 'editing' })}>
      <Textarea
        variant="plain"
        aria-label="Card title"
        // A drag starts from the card surface; selecting text here must not
        onPointerDown={(event) => event.stopPropagation()}
        {...edit.inputProps}
      />
    </div>
  );
}
