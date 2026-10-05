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

export function isLabelColor(value: string): value is LabelColor {
  return (LABEL_COLORS as readonly string[]).includes(value);
}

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

// Step 9 fill alone, for the swatches that pick a board color
export const swatchColorClasses: Record<LabelColor, string> = {
  tomato: 'bg-tomato-9',
  orange: 'bg-orange-9',
  amber: 'bg-amber-9',
  grass: 'bg-grass-9',
  teal: 'bg-teal-9',
  blue: 'bg-blue-9',
  violet: 'bg-violet-9',
  pink: 'bg-pink-9',
};

// Solid step 9 fill with white text, for board tiles
export const solidColorClasses: Record<LabelColor, string> = {
  tomato: 'bg-tomato-9 text-white hover:bg-tomato-10',
  orange: 'bg-orange-9 text-white hover:bg-orange-10',
  amber: 'bg-amber-9 text-white hover:bg-amber-10',
  grass: 'bg-grass-9 text-white hover:bg-grass-10',
  teal: 'bg-teal-9 text-white hover:bg-teal-10',
  blue: 'bg-blue-9 text-white hover:bg-blue-10',
  violet: 'bg-violet-9 text-white hover:bg-violet-10',
  pink: 'bg-pink-9 text-white hover:bg-pink-10',
};
