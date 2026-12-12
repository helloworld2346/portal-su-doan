import React, { useEffect, useState } from 'react';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import LinkExtension from '@tiptap/extension-link';
import ImageExtension from '@tiptap/extension-image';
import Placeholder from '@tiptap/extension-placeholder';
import {
  LuAlignCenter,
  LuAlignJustify,
  LuAlignLeft,
  LuAlignRight,
  LuBold,
  LuHeading2,
  LuHeading3,
  LuImage,
  LuItalic,
  LuLink2,
  LuList,
  LuListOrdered,
  LuQuote,
  LuRedo2,
  LuRemoveFormatting,
  LuStrikethrough,
  LuUnderline,
  LuUndo2,
  LuUpload,
} from 'react-icons/lu';
import { uploadImageFile } from '../../utils/upload';

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
}

interface ToolbarBtnProps {
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
  title: string;
  children: React.ReactNode;
}

const ToolbarBtn: React.FC<ToolbarBtnProps> = ({
  onClick,
  active,
  disabled,
  title,
  children,
}) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    title={title}
    className={`w-7 h-7 inline-flex items-center justify-center rounded text-xs transition-colors mr-0.5 mb-0.5 ${
      active
        ? 'bg-primary text-white shadow-sm'
        : 'text-ink hover:bg-white hover:text-primary-dark'
    } ${disabled ? 'opacity-35 cursor-not-allowed' : ''}`}
  >
    {children}
  </button>
);

const ToolbarDivider: React.FC = () => (
  <span className="inline-block w-px h-5 bg-border-subtle mx-1.5 align-middle" />
);

export const RichTextEditor: React.FC<RichTextEditorProps> = ({
  value,
  onChange,
  placeholder = 'Nhập nội dung bài viết tại đây... Hỗ trợ tiêu đề mục, in đậm, trích dẫn, danh sách và chèn ảnh.',
}) => {
  const [popoverMode, setPopoverMode] = useState<'none' | 'image' | 'link'>('none');
  const [urlInput, setUrlInput] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
      }),
      Underline,
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      LinkExtension.configure({
        openOnClick: false,
        HTMLAttributes: {
          rel: 'noopener noreferrer',
          target: '_blank',
        },
      }),
      ImageExtension.configure({
        inline: false,
      }),
      Placeholder.configure({
        placeholder,
      }),
    ],
    content: value,
    onUpdate: ({ editor: ed }) => {
      onChange(ed.getHTML());
    },
  });

  // Keep editor synced when switching between articles in modal
  useEffect(() => {
    if (!editor) return;
    if (editor.getHTML() !== value) {
      editor.commands.setContent(value || '', false);
    }
  }, [editor, value]);

  if (!editor) {
    return (
      <div className="border border-border-subtle rounded-md bg-white p-4 text-xs text-ink-muted">
        Đang khởi tạo trình soạn thảo Tiptap...
      </div>
    );
  }

  const plainText = editor.getText().trim();
  const wordCount = plainText ? plainText.split(/\s+/).length : 0;

  const openPopover = (mode: 'image' | 'link') => {
    if (popoverMode === mode) {
      setPopoverMode('none');
      setUrlInput('');
      return;
    }
    if (mode === 'link') {
      const existing = editor.getAttributes('link').href || '';
      setUrlInput(existing);
    } else {
      setUrlInput('');
    }
    setPopoverMode(mode);
  };

  const applyUrl = () => {
    const clean = urlInput.trim();
    if (popoverMode === 'image') {
      if (clean) {
        editor.chain().focus().setImage({ src: clean }).run();
      }
    } else if (popoverMode === 'link') {
      if (!clean) {
        editor.chain().focus().extendMarkRange('link').unsetLink().run();
      } else {
        editor.chain().focus().extendMarkRange('link').setLink({ href: clean }).run();
      }
    }
    setPopoverMode('none');
    setUrlInput('');
  };

  const handleUploadInlineImage = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const uploadedUrl = await uploadImageFile(file);
      editor.chain().focus().setImage({ src: uploadedUrl }).run();
      setPopoverMode('none');
      setUrlInput('');
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  return (
    <div className="border border-border-subtle rounded-md bg-white overflow-hidden focus-within:border-primary transition-colors">
      {/* Toolbar */}
      <div className="bg-page-bg border-b border-border-subtle px-2.5 py-2 flex flex-wrap items-center">
        {/* Undo / Redo */}
        <ToolbarBtn
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().undo()}
          title="Hoàn tác (Ctrl+Z)"
        >
          <LuUndo2 className="w-3.5 h-3.5" />
        </ToolbarBtn>
        <ToolbarBtn
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().redo()}
          title="Làm lại (Ctrl+Y)"
        >
          <LuRedo2 className="w-3.5 h-3.5" />
        </ToolbarBtn>

        <ToolbarDivider />

        {/* Headings */}
        <ToolbarBtn
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          active={editor.isActive('heading', { level: 2 })}
          title="Tiêu đề mục (H2)"
        >
          <LuHeading2 className="w-3.5 h-3.5" />
        </ToolbarBtn>
        <ToolbarBtn
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          active={editor.isActive('heading', { level: 3 })}
          title="Tiêu đề phụ (H3)"
        >
          <LuHeading3 className="w-3.5 h-3.5" />
        </ToolbarBtn>

        <ToolbarDivider />

        {/* Inline formatting */}
        <ToolbarBtn
          onClick={() => editor.chain().focus().toggleBold().run()}
          active={editor.isActive('bold')}
          title="In đậm (Ctrl+B)"
        >
          <LuBold className="w-3.5 h-3.5" />
        </ToolbarBtn>
        <ToolbarBtn
          onClick={() => editor.chain().focus().toggleItalic().run()}
          active={editor.isActive('italic')}
          title="In nghiêng (Ctrl+I)"
        >
          <LuItalic className="w-3.5 h-3.5" />
        </ToolbarBtn>
        <ToolbarBtn
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          active={editor.isActive('underline')}
          title="Gạch chân (Ctrl+U)"
        >
          <LuUnderline className="w-3.5 h-3.5" />
        </ToolbarBtn>
        <ToolbarBtn
          onClick={() => editor.chain().focus().toggleStrike().run()}
          active={editor.isActive('strike')}
          title="Gạch ngang"
        >
          <LuStrikethrough className="w-3.5 h-3.5" />
        </ToolbarBtn>

        <ToolbarDivider />

        {/* Alignment */}
        <ToolbarBtn
          onClick={() => editor.chain().focus().setTextAlign('left').run()}
          active={editor.isActive({ textAlign: 'left' })}
          title="Căn trái"
        >
          <LuAlignLeft className="w-3.5 h-3.5" />
        </ToolbarBtn>
        <ToolbarBtn
          onClick={() => editor.chain().focus().setTextAlign('center').run()}
          active={editor.isActive({ textAlign: 'center' })}
          title="Căn giữa"
        >
          <LuAlignCenter className="w-3.5 h-3.5" />
        </ToolbarBtn>
        <ToolbarBtn
          onClick={() => editor.chain().focus().setTextAlign('right').run()}
          active={editor.isActive({ textAlign: 'right' })}
          title="Căn phải"
        >
          <LuAlignRight className="w-3.5 h-3.5" />
        </ToolbarBtn>
        <ToolbarBtn
          onClick={() => editor.chain().focus().setTextAlign('justify').run()}
          active={editor.isActive({ textAlign: 'justify' })}
          title="Căn đều hai bên"
        >
          <LuAlignJustify className="w-3.5 h-3.5" />
        </ToolbarBtn>

        <ToolbarDivider />

        {/* Lists & Quote */}
        <ToolbarBtn
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          active={editor.isActive('bulletList')}
          title="Danh sách gạch đầu dòng"
        >
          <LuList className="w-3.5 h-3.5" />
        </ToolbarBtn>
        <ToolbarBtn
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          active={editor.isActive('orderedList')}
          title="Danh sách đánh số"
        >
          <LuListOrdered className="w-3.5 h-3.5" />
        </ToolbarBtn>
        <ToolbarBtn
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          active={editor.isActive('blockquote')}
          title="Trích dẫn nổi bật"
        >
          <LuQuote className="w-3.5 h-3.5" />
        </ToolbarBtn>

        <ToolbarDivider />

        {/* Media & Link */}
        <ToolbarBtn
          onClick={() => openPopover('image')}
          active={popoverMode === 'image'}
          title="Chèn ảnh minh họa (URL)"
        >
          <LuImage className="w-3.5 h-3.5" />
        </ToolbarBtn>
        <ToolbarBtn
          onClick={() => openPopover('link')}
          active={popoverMode === 'link' || editor.isActive('link')}
          title="Chèn / Sửa liên kết"
        >
          <LuLink2 className="w-3.5 h-3.5" />
        </ToolbarBtn>
        <ToolbarBtn
          onClick={() =>
            editor.chain().focus().clearNodes().unsetAllMarks().run()
          }
          title="Xóa định dạng"
        >
          <LuRemoveFormatting className="w-3.5 h-3.5" />
        </ToolbarBtn>
      </div>

      {/* Inline URL Popover (Image Upload/URL or Link) */}
      {popoverMode !== 'none' && (
        <div className="px-3 py-2 bg-[#EFF6F9] border-b border-border-subtle flex flex-wrap items-center text-xs">
          {popoverMode === 'image' && (
            <>
              <label
                htmlFor="tiptap-inline-image-upload"
                className="h-8 px-3 rounded bg-[#1F5B37] hover:bg-[#174429] text-white font-bold inline-flex items-center cursor-pointer mr-2 flex-shrink-0"
              >
                <LuUpload className="w-3.5 h-3.5 mr-1.5" />
                <span>{uploadingImage ? 'Đang tải...' : 'Tải ảnh từ máy'}</span>
              </label>
              <input
                id="tiptap-inline-image-upload"
                type="file"
                accept="image/*"
                onChange={handleUploadInlineImage}
                className="hidden"
              />
            </>
          )}
          <span className="font-bold text-primary-dark mr-2 flex-shrink-0">
            {popoverMode === 'image' ? 'hoặc URL:' : 'URL liên kết:'}
          </span>
          <input
            type="text"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                applyUrl();
              }
            }}
            placeholder={
              popoverMode === 'image'
                ? '/uploads/anh-minh-hoa.jpg hoặc https://...'
                : 'https://... (để trống để gỡ liên kết)'
            }
            className="flex-1 min-w-[180px] h-8 px-2.5 bg-white border border-border-subtle rounded mr-2"
          />
          <button
            type="button"
            onClick={applyUrl}
            className="h-8 px-3 rounded bg-primary hover:bg-primary-dark text-white font-bold mr-1.5"
          >
            Áp dụng
          </button>
          <button
            type="button"
            onClick={() => {
              setPopoverMode('none');
              setUrlInput('');
            }}
            className="h-8 px-2.5 rounded bg-white border border-border-subtle text-ink-muted hover:text-ink font-semibold"
          >
            Hủy
          </button>
        </div>
      )}

      {/* Editable Canvas */}
      <div className="tiptap-content max-h-[420px] overflow-y-auto bg-white">
        <EditorContent editor={editor} />
      </div>

      {/* Status Footer */}
      <div className="px-3 py-1.5 bg-page-bg border-t border-border-subtle flex items-center justify-end text-[11px] text-ink-muted">
        <span className="tabular-nums font-medium">
          {wordCount} từ &bull; {plainText.length} ký tự
        </span>
      </div>
    </div>
  );
};
