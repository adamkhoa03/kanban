// Fixed label palette from DESIGN.md: step 3 background with step 11 text keeps
// contrast in both themes, and chips and avatars share it
export const LABEL_COLORS = [
  'tomato',
  'orange',
  'amber',
  'grass',
  'teal',
  'blue',
  'violet',
  'pink',
] as const;

export type LabelColor = (typeof LABEL_COLORS)[number];

export const labelColorClasses: Record<LabelColor, string> = {
  tomato: 'bg-tomato-3 text-tomato-11',
  orange: 'bg-orange-3 text-orange-11',
  amber: 'bg-amber-3 text-amber-11',
  grass: 'bg-grass-3 text-grass-11',
  teal: 'bg-teal-3 text-teal-11',
  blue: 'bg-blue-3 text-blue-11',
  violet: 'bg-violet-3 text-violet-11',
  pink: 'bg-pink-3 text-pink-11',
};
