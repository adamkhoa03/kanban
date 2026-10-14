import {
  defaultAnimateLayoutChanges,
  type AnimateLayoutChanges,
} from '@dnd-kit/sortable';

// dnd-kit only animates reorders right after a drop. Also animate the ones
// from realtime or filters; drops keep dnd-kit's rule (DESIGN 4).
export const animateLayoutChanges: AnimateLayoutChanges = (args) =>
  args.wasDragging ? defaultAnimateLayoutChanges(args) : true;
