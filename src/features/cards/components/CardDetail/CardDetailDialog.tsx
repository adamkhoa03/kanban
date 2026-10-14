import { Archive } from 'lucide-react';
import { useEffect } from 'react';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import type { BoardDetail, CardMeta } from '@/features/boards';

import type { Card } from '../../types';
import { Activity } from './Activity';
import { Checklists } from './Checklists';
import { CardDetailContext, type CardDetailActions } from './context';
import { Description } from './Description';
import { Header } from './Header';
import { Sidebar } from './Sidebar';

type CardDetailDialogProps = {
  board: BoardDetail;
  cardId: string;
  cardMeta: (card: Card) => CardMeta;
  actions: CardDetailActions;
  currentUserId: string;
  onClose: () => void;
};

// The card opened from `?card=` (DESIGN section 6.4): a 760 dialog that
// becomes a full sheet under 768px, scrolling on the left, properties on the right
export function CardDetailDialog({
  board,
  cardId,
  cardMeta,
  actions,
  currentUserId,
  onClose,
}: CardDetailDialogProps) {
  const card = board.cards.find((candidate) => candidate.id === cardId);

  // Gone, or a link to a card this board never had: nothing to show
  useEffect(() => {
    if (!card) onClose();
  }, [card, onClose]);

  if (!card) return null;

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent
        size="lg"
        aria-describedby={undefined}
        className="gap-0 overflow-hidden p-0 max-md:top-0 max-md:left-0 max-md:h-dvh max-md:max-h-dvh max-md:w-screen max-md:max-w-none max-md:translate-0 max-md:rounded-none"
      >
        <CardDetailContext.Provider
          value={{
            board,
            card,
            list: board.lists.find((list) => list.id === card.listId),
            meta: cardMeta(card),
            actions,
            currentUserId,
            onClose,
          }}
        >
          <Header />
          {card.archivedAt && (
            <div className="flex items-center gap-2 border-b border-amber-6 bg-amber-3 px-4 py-2 text-sm text-amber-11">
              <Archive className="size-4 shrink-0" />
              <span className="flex-1">This card is archived.</span>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => actions.restoreCard(card.id)}
              >
                Restore
              </Button>
            </div>
          )}
          {/* One column under 1024: the whole body scrolls, properties last */}
          <div className="grid min-h-0 flex-1 max-lg:overflow-y-auto lg:grid-cols-[1fr_240px]">
            <div className="flex min-h-40 flex-col gap-6 p-4 lg:overflow-y-auto">
              <Description />
              <Checklists />
              <Activity />
            </div>
            <Sidebar />
          </div>
        </CardDetailContext.Provider>
      </DialogContent>
    </Dialog>
  );
}
