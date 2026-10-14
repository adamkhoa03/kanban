export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: '14.18';
  };
  public: {
    Tables: {
      activities: {
        Row: {
          actor_id: string | null;
          board_id: string;
          card_id: string | null;
          created_at: string;
          id: string;
          payload: Json;
          type: string;
        };
        Insert: {
          actor_id?: string | null;
          board_id: string;
          card_id?: string | null;
          created_at?: string;
          id?: string;
          payload?: Json;
          type: string;
        };
        Update: {
          actor_id?: string | null;
          board_id?: string;
          card_id?: string | null;
          created_at?: string;
          id?: string;
          payload?: Json;
          type?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'activities_board_id_fkey';
            columns: ['board_id'];
            isOneToOne: false;
            referencedRelation: 'boards';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'activities_card_id_fkey';
            columns: ['card_id'];
            isOneToOne: false;
            referencedRelation: 'cards';
            referencedColumns: ['id'];
          },
        ];
      };
      attachments: {
        Row: {
          card_id: string;
          id: string;
          mime: string;
          name: string;
          path: string;
          size: number;
        };
        Insert: {
          card_id: string;
          id?: string;
          mime: string;
          name: string;
          path: string;
          size: number;
        };
        Update: {
          card_id?: string;
          id?: string;
          mime?: string;
          name?: string;
          path?: string;
          size?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'attachments_card_id_fkey';
            columns: ['card_id'];
            isOneToOne: false;
            referencedRelation: 'cards';
            referencedColumns: ['id'];
          },
        ];
      };
      board_members: {
        Row: {
          board_id: string;
          role: Database['public']['Enums']['board_role'];
          user_id: string;
        };
        Insert: {
          board_id: string;
          role?: Database['public']['Enums']['board_role'];
          user_id: string;
        };
        Update: {
          board_id?: string;
          role?: Database['public']['Enums']['board_role'];
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'board_members_board_id_fkey';
            columns: ['board_id'];
            isOneToOne: false;
            referencedRelation: 'boards';
            referencedColumns: ['id'];
          },
        ];
      };
      boards: {
        Row: {
          bg: string | null;
          created_by: string | null;
          id: string;
          name: string;
          workspace_id: string;
        };
        Insert: {
          bg?: string | null;
          created_by?: string | null;
          id?: string;
          name: string;
          workspace_id: string;
        };
        Update: {
          bg?: string | null;
          created_by?: string | null;
          id?: string;
          name?: string;
          workspace_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'boards_workspace_id_fkey';
            columns: ['workspace_id'];
            isOneToOne: false;
            referencedRelation: 'workspaces';
            referencedColumns: ['id'];
          },
        ];
      };
      card_assignees: {
        Row: {
          card_id: string;
          user_id: string;
        };
        Insert: {
          card_id: string;
          user_id: string;
        };
        Update: {
          card_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'card_assignees_card_id_fkey';
            columns: ['card_id'];
            isOneToOne: false;
            referencedRelation: 'cards';
            referencedColumns: ['id'];
          },
        ];
      };
      card_labels: {
        Row: {
          card_id: string;
          label_id: string;
        };
        Insert: {
          card_id: string;
          label_id: string;
        };
        Update: {
          card_id?: string;
          label_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'card_labels_card_id_fkey';
            columns: ['card_id'];
            isOneToOne: false;
            referencedRelation: 'cards';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'card_labels_label_id_fkey';
            columns: ['label_id'];
            isOneToOne: false;
            referencedRelation: 'labels';
            referencedColumns: ['id'];
          },
        ];
      };
      cards: {
        Row: {
          archived_at: string | null;
          board_id: string;
          created_by: string | null;
          description: string | null;
          due_at: string | null;
          id: string;
          list_id: string;
          position: string;
          title: string;
        };
        Insert: {
          archived_at?: string | null;
          board_id: string;
          created_by?: string | null;
          description?: string | null;
          due_at?: string | null;
          id?: string;
          list_id: string;
          position: string;
          title: string;
        };
        Update: {
          archived_at?: string | null;
          board_id?: string;
          created_by?: string | null;
          description?: string | null;
          due_at?: string | null;
          id?: string;
          list_id?: string;
          position?: string;
          title?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'cards_board_id_fkey';
            columns: ['board_id'];
            isOneToOne: false;
            referencedRelation: 'boards';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'cards_list_id_board_id_fkey';
            columns: ['list_id', 'board_id'];
            isOneToOne: false;
            referencedRelation: 'lists';
            referencedColumns: ['id', 'board_id'];
          },
        ];
      };
      checklist_items: {
        Row: {
          checklist_id: string;
          done: boolean;
          id: string;
          position: string;
          text: string;
        };
        Insert: {
          checklist_id: string;
          done?: boolean;
          id?: string;
          position: string;
          text: string;
        };
        Update: {
          checklist_id?: string;
          done?: boolean;
          id?: string;
          position?: string;
          text?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'checklist_items_checklist_id_fkey';
            columns: ['checklist_id'];
            isOneToOne: false;
            referencedRelation: 'checklists';
            referencedColumns: ['id'];
          },
        ];
      };
      checklists: {
        Row: {
          card_id: string;
          id: string;
          position: string;
          title: string;
        };
        Insert: {
          card_id: string;
          id?: string;
          position: string;
          title: string;
        };
        Update: {
          card_id?: string;
          id?: string;
          position?: string;
          title?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'checklists_card_id_fkey';
            columns: ['card_id'];
            isOneToOne: false;
            referencedRelation: 'cards';
            referencedColumns: ['id'];
          },
        ];
      };
      comments: {
        Row: {
          author_id: string | null;
          body: string;
          card_id: string;
          created_at: string;
          id: string;
        };
        Insert: {
          author_id?: string | null;
          body: string;
          card_id: string;
          created_at?: string;
          id?: string;
        };
        Update: {
          author_id?: string | null;
          body?: string;
          card_id?: string;
          created_at?: string;
          id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'comments_card_id_fkey';
            columns: ['card_id'];
            isOneToOne: false;
            referencedRelation: 'cards';
            referencedColumns: ['id'];
          },
        ];
      };
      invites: {
        Row: {
          board_id: string;
          created_at: string;
          created_by: string | null;
          expires_at: string;
          id: string;
          role: Database['public']['Enums']['board_role'];
        };
        Insert: {
          board_id: string;
          created_at?: string;
          created_by?: string | null;
          expires_at?: string;
          id?: string;
          role?: Database['public']['Enums']['board_role'];
        };
        Update: {
          board_id?: string;
          created_at?: string;
          created_by?: string | null;
          expires_at?: string;
          id?: string;
          role?: Database['public']['Enums']['board_role'];
        };
        Relationships: [
          {
            foreignKeyName: 'invites_board_id_fkey';
            columns: ['board_id'];
            isOneToOne: false;
            referencedRelation: 'boards';
            referencedColumns: ['id'];
          },
        ];
      };
      labels: {
        Row: {
          board_id: string;
          color: string;
          id: string;
          name: string;
        };
        Insert: {
          board_id: string;
          color: string;
          id?: string;
          name: string;
        };
        Update: {
          board_id?: string;
          color?: string;
          id?: string;
          name?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'labels_board_id_fkey';
            columns: ['board_id'];
            isOneToOne: false;
            referencedRelation: 'boards';
            referencedColumns: ['id'];
          },
        ];
      };
      lists: {
        Row: {
          board_id: string;
          id: string;
          position: string;
          title: string;
        };
        Insert: {
          board_id: string;
          id?: string;
          position: string;
          title: string;
        };
        Update: {
          board_id?: string;
          id?: string;
          position?: string;
          title?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'lists_board_id_fkey';
            columns: ['board_id'];
            isOneToOne: false;
            referencedRelation: 'boards';
            referencedColumns: ['id'];
          },
        ];
      };
      profiles: {
        Row: {
          avatar_url: string | null;
          display_name: string;
          id: string;
        };
        Insert: {
          avatar_url?: string | null;
          display_name: string;
          id: string;
        };
        Update: {
          avatar_url?: string | null;
          display_name?: string;
          id?: string;
        };
        Relationships: [];
      };
      workspaces: {
        Row: {
          id: string;
          name: string;
          owner_id: string;
        };
        Insert: {
          id?: string;
          name: string;
          owner_id: string;
        };
        Update: {
          id?: string;
          name?: string;
          owner_id?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      accept_invite: { Args: { invite_id: string }; Returns: string };
      invite_preview: {
        Args: { invite_id: string };
        Returns: {
          already_member: boolean;
          board_id: string;
          board_name: string;
          expires_at: string;
          invited_by: string;
          role: Database['public']['Enums']['board_role'];
        }[];
      };
    };
    Enums: {
      board_role: 'owner' | 'member' | 'viewer';
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>;

type DefaultSchema = DatabaseWithoutInternals[Extract<
  keyof Database,
  'public'
>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] &
        DefaultSchema['Views'])
    ? (DefaultSchema['Tables'] &
        DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema['Enums'] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums']
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums'][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums']
    ? DefaultSchema['Enums'][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema['CompositeTypes']
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes']
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes'][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes']
    ? DefaultSchema['CompositeTypes'][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      board_role: ['owner', 'member', 'viewer'],
    },
  },
} as const;
