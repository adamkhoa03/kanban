import { z } from 'zod';

import { LABEL_COLORS } from '@/components/ui/label-colors';

// '' is the "No color" swatch; the api stores it as null
export const boardSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Enter a name for the board.')
    .max(80, 'Keep the name under 80 characters.'),
  bg: z.union([z.enum(LABEL_COLORS), z.literal('')]),
});

export type BoardFormInput = z.infer<typeof boardSchema>;
