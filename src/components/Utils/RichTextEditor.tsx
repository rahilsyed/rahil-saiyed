import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';

export default function RichTextEditor({ onChange }:any) {
  const editor = useEditor({
    extensions: [StarterKit],
    content: '<p>Start typing here...</p>',
    onUpdate: ({ editor }) => {
      onChange?.(editor.getHTML()); // Passes HTML string to parent
    },
  });

  if (!editor) return null;

  return (
    <div style={{ border: '1px solid #ccc', borderRadius: '6px', maxWidth: '500px' }}>
      {/* Toolbar */}
      <div style={{ padding: '8px', borderBottom: '1px solid #eee', display: 'flex', gap: '8px' }}>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          style={{
            fontWeight: 'bold',
            background: editor.isActive('bold') ? '#e0e0e0' : 'transparent',
            border: '1px solid #ccc',
            borderRadius: '4px',
            cursor: 'pointer',
          }}
        >
          B
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          style={{
            fontStyle: 'italic',
            background: editor.isActive('italic') ? '#e0e0e0' : 'transparent',
            border: '1px solid #ccc',
            borderRadius: '4px',
            cursor: 'pointer',
          }}
        >
          I
        </button>
      </div>

      {/* Editable Area */}
      <EditorContent editor={editor} style={{ padding: '12px', minHeight: '120px' }} />
    </div>
  );
}
