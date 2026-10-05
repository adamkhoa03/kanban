import { ApiError } from '@/lib/api-error';
import { supabase } from '@/lib/supabase';
import type { Tables } from '@/types/database.types';

import type { Workspace } from '../types';

export function toWorkspace(row: Tables<'workspaces'>): Workspace {
  return { id: row.id, name: row.name };
}

export const workspacesApi = {
  // v1 has one workspace per account, so the first one is the one
  async current(): Promise<Workspace> {
    const { data, error } = await supabase
      .from('workspaces')
      .select('*')
      .order('name')
      .limit(1)
      .single();
    if (error) throw new ApiError(error.code, error.message);
    return toWorkspace(data);
  },
};
