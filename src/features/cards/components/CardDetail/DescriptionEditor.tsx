import { Placeholder } from '@tiptap/extensions';
import { EditorContent, useEditor, useEditorState } from '@tiptap/react';
import { BubbleMenu } from '@tiptap/react/menus';
import StarterKit from '@tiptap/starter-kit';
import {
  Bold,
  Code,
  Heading2,
  Italic,
  List,
  ListOrdered,
  Strikethrough,
} from 'lucide-react';
import { useEffect, type ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { Tooltip } from '@/components/ui/tooltip';

type DescriptionEditorProps = {
  // HTML, or null for an empty description
  value: string | null;
  onSave: (html: string | null) => void;
};

// Loaded on demand (it is the heaviest thing in the app) and saved on blur.
// Formatting lives in a menu that appears over the selection, DESIGN 6.4.
// The box is framed like the outline Textarea so it reads as a field on the
// dialog surface.
export default function DescriptionEditor({
  value,
  onSave,
}: DescriptionEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3] }, link: false }),
      Placeholder.configure({ placeholder: 'Add a description…' }),
    ],
    content: value ?? '',
    editorProps: {
      attributes: {
        class:
          'rich-text focus-ring min-h-20 rounded-sm border border-gray-7 bg-gray-3 px-2.5 py-2 text-md text-gray-12 outline-none transition-colors duration-120 ease-out hover:border-gray-8',
        'aria-label': 'Description',
      },
    },
    onBlur: ({ editor: current }) => {
      const html = current.isEmpty ? null : current.getHTML();
      if (html !== value) onSave(html);
    },
  });

  // Someone else may have changed the text while the card was open
  useEffect(() => {
    if (!editor || editor.isDestroyed || editor.isFocused) return;
    const shown = editor.isEmpty ? null : editor.getHTML();
    if (shown !== value) editor.commands.setContent(value ?? '');
  }, [editor, value]);

  const active = useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      bold: current.isActive('bold'),
      italic: current.isActive('italic'),
      strike: current.isActive('strike'),
      code: current.isActive('code'),
      heading: current.isActive('heading', { level: 2 }),
      bulletList: current.isActive('bulletList'),
      orderedList: current.isActive('orderedList'),
    }),
  });

  const chain = () => editor.chain().focus();

  return (
    <>
      <BubbleMenu
        editor={editor}
        className="flex gap-0.5 rounded-lg border border-gray-7 bg-bg p-1 shadow-lg"
      >
        <Mark
          label="Bold"
          shortcut="ctrl b"
          active={active.bold}
          onClick={() => chain().toggleBold().run()}
        >
          <Bold />
        </Mark>
        <Mark
          label="Italic"
          shortcut="ctrl i"
          active={active.italic}
          onClick={() => chain().toggleItalic().run()}
        >
          <Italic />
        </Mark>
        <Mark
          label="Strikethrough"
          active={active.strike}
          onClick={() => chain().toggleStrike().run()}
        >
          <Strikethrough />
        </Mark>
        <Mark
          label="Code"
          shortcut="ctrl e"
          active={active.code}
          onClick={() => chain().toggleCode().run()}
        >
          <Code />
        </Mark>
        <Mark
          label="Heading"
          active={active.heading}
          onClick={() => chain().toggleHeading({ level: 2 }).run()}
        >
          <Heading2 />
        </Mark>
        <Mark
          label="Bullet list"
          active={active.bulletList}
          onClick={() => chain().toggleBulletList().run()}
        >
          <List />
        </Mark>
        <Mark
          label="Numbered list"
          active={active.orderedList}
          onClick={() => chain().toggleOrderedList().run()}
        >
          <ListOrdered />
        </Mark>
      </BubbleMenu>
      <EditorContent editor={editor} />
    </>
  );
}

type MarkProps = {
  label: string;
  shortcut?: string;
  active: boolean;
  onClick: () => void;
  children: ReactNode;
};

// A formatting toggle; pressing it must not blur the editor, or the
// selection would be lost and the description saved early
function Mark({ label, shortcut, active, onClick, children }: MarkProps) {
  return (
    <Tooltip content={label} shortcut={shortcut}>
      <Button
        variant={active ? 'secondary' : 'ghost'}
        size="icon"
        aria-label={label}
        aria-pressed={active}
        icon={children}
        onMouseDown={(event) => event.preventDefault()}
        onClick={onClick}
      />
    </Tooltip>
  );
}
