import { Select } from '../ui/Select';
import React, { useEffect, useState } from 'react';
import { Extension, Node, mergeAttributes } from '@tiptap/core';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import LinkExtension from '@tiptap/extension-link';
import ImageExtension from '@tiptap/extension-image';
import Placeholder from '@tiptap/extension-placeholder';
import TextStyle from '@tiptap/extension-text-style';
import Color from '@tiptap/extension-color';
import FontFamily from '@tiptap/extension-font-family';
import Highlight from '@tiptap/extension-highlight';
import {
  LuAlignCenter,
  LuAlignJustify,
  LuAlignLeft,
  LuAlignRight,
  LuBold,
  LuHeading2,
  LuHeading3,
  LuHighlighter,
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
  LuVideo,
} from 'react-icons/lu';
import { uploadImageFile } from '../../utils/upload';

/**
 * Custom Tiptap FontSize extension built on top of TextStyle.
 */
const VideoExtension = Node.create({
  name: 'video',
  group: 'block',
  atom: true,
  addAttributes() {
    return {
      src: { default: null },
      controls: { default: true },
    };
  },
  parseHTML() {
    return [{ tag: 'video' }];
  },
  renderHTML({ HTMLAttributes }) {
    return [
      'video',
      mergeAttributes(
        {
          controls: 'true',
          playsinline: 'true',
          style: 'width:100%;max-height:480px;border-radius:8px;margin:12px 0;background:#000;',
        },
        HTMLAttributes
      ),
    ];
  },
});

const FontSize = Extension.create({
  name: 'fontSize',
  addGlobalAttributes() {
    return [
      {
        types: ['textStyle'],
        attributes: {
          fontSize: {
            default: null,
            parseHTML: (element) => element.style.fontSize || null,
            renderHTML: (attributes) => {
              if (!attributes.fontSize) return {};
              return { style: `font-size: ${attributes.fontSize}` };
            },
          },
        },
      },
    ];
  },
});

const FONT_OPTIONS = [
  { label: 'Mặc định (Be Vietnam Pro)', value: '' },
  { label: 'Be Vietnam Pro', value: '"Be Vietnam Pro", sans-serif' },
  { label: 'Merriweather (Báo chí)', value: 'Merriweather, Georgia, serif' },
  { label: 'Times New Roman', value: '"Times New Roman", Times, serif' },
  { label: 'Arial', value: 'Arial, Helvetica, sans-serif' },
  { label: 'Monospace', value: 'ui-monospace, SFMono-Regular, Menlo, monospace' },
];

const FONT_SIZE_OPTIONS = [
  { label: 'Cỡ mặc định', value: '' },
  { label: '13px', value: '13px' },
  { label: '14px', value: '14px' },
  { label: '16px', value: '16px' },
  { label: '18px', value: '18px' },
  { label: '20px', value: '20px' },
  { label: '24px', value: '24px' },
  { label: '28px', value: '28px' },
];

const TEXT_COLOR_PRESETS = [
  { label: 'Đen mặc định', color: '#1A242F' },
  { label: 'Đỏ cờ', color: '#B91C1C' },
  { label: 'Xanh Portal', color: '#2596be' },
  { label: 'Xanh đậm', color: '#186885' },
  { label: 'Xanh quân đội', color: '#1F5B37' },
  { label: 'Vàng đồng', color: '#B45309' },
  { label: 'Xám ghi', color: '#475569' },
];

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
  placeholder = 'Nhập nội dung bài viết tại đây... Hỗ trợ tiêu đề mục, font chữ, cỡ chữ, màu chữ, trích dẫn, danh sách và chèn ảnh.',
}) => {
  const [popoverMode, setPopoverMode] = useState<'none' | 'image' | 'video' | 'link'>('none');
  const [urlInput, setUrlInput] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
      }),
      TextStyle,
      Color,
      FontFamily,
      FontSize,
      Highlight.configure({ multicolor: true }),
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
      VideoExtension,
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
        Đang khởi tạo trình soạn thảo...
      </div>
    );
  }

  const plainText = editor.getText().trim();
  const wordCount = plainText ? plainText.split(/\s+/).length : 0;

  const activeTextStyle = editor.getAttributes('textStyle');
  const currentFont = activeTextStyle.fontFamily || '';
  const currentFontSize = activeTextStyle.fontSize || '';
  const currentColor = activeTextStyle.color || '#1A242F';

  const openPopover = (mode: 'image' | 'video' | 'link') => {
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
    } else if (popoverMode === 'video') {
      if (clean) {
        editor
          .chain()
          .focus()
          .insertContent({ type: 'video', attrs: { src: clean } })
          .run();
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
      const uploadedUrl = await uploadImageFile(file, 'articles');
      editor.chain().focus().setImage({ src: uploadedUrl }).run();
      setPopoverMode('none');
      setUrlInput('');
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const handleUploadInlineVideo = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const uploadedUrl = await uploadImageFile(file, 'articles');
      editor
        .chain()
        .focus()
        .insertContent({ type: 'video', attrs: { src: uploadedUrl } })
        .run();
      setPopoverMode('none');
      setUrlInput('');
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  return (
    <div className="border border-border-subtle rounded-md bg-white overflow-hidden focus-within:border-primary transition-colors">
      {/* Row 1: Font Family, Font Size, Text Color, Highlight */}
      <div className="bg-page-bg border-b border-border-subtle px-2.5 py-1.5 flex flex-wrap items-center text-xs">
        <Select
          aria-label="Chọn font chữ"
          title="Font chữ"
          value={currentFont}
          onChange={(e) => {
            const val = e.target.value;
            if (!val) {
              editor.chain().focus().unsetFontFamily().run();
            } else {
              editor.chain().focus().setFontFamily(val).run();
            }
          }}
          className="h-7 px-2 bg-white border border-border-subtle rounded text-[11.5px] font-medium text-ink mr-1.5 mb-0.5 focus:border-primary focus:outline-none"
        >
          {FONT_OPTIONS.map((opt) => (
            <option key={opt.label} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </Select>

        <Select
          aria-label="Chọn cỡ chữ"
          title="Cỡ chữ"
          value={currentFontSize}
          onChange={(e) => {
            const val = e.target.value;
            if (!val) {
              editor.chain().focus().setMark('textStyle', { fontSize: null }).removeEmptyTextStyle().run();
            } else {
              editor.chain().focus().setMark('textStyle', { fontSize: val }).run();
            }
          }}
          className="h-7 px-2 bg-white border border-border-subtle rounded text-[11.5px] font-medium text-ink mr-1.5 mb-0.5 focus:border-primary focus:outline-none"
        >
          {FONT_SIZE_OPTIONS.map((opt) => (
            <option key={opt.label} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </Select>

        <ToolbarDivider />

        {/* Text Color Swatches + Native Picker */}
        <div className="flex items-center mr-1.5 mb-0.5">
          <span className="text-[11px] font-semibold text-ink-muted mr-1.5">
            Màu chữ:
          </span>
          {TEXT_COLOR_PRESETS.map((preset) => (
            <button
              key={preset.color}
              type="button"
              title={preset.label}
              onClick={() => editor.chain().focus().setColor(preset.color).run()}
              className={`w-4 h-4 rounded-full mr-1 border transition-transform hover:scale-110 ${
                currentColor.toLowerCase() === preset.color.toLowerCase()
                  ? 'border-ink ring-1 ring-primary'
                  : 'border-slate-300'
              }`}
              style={{ backgroundColor: preset.color }}
            />
          ))}
          <input
            type="color"
            title="Chọn màu chữ tùy ý"
            value={currentColor}
            onChange={(e) => editor.chain().focus().setColor(e.target.value).run()}
            className="w-6 h-6 p-0 border border-border-subtle rounded cursor-pointer bg-white ml-0.5"
          />
        </div>

        <ToolbarDivider />

        {/* Highlight toggle */}
        <ToolbarBtn
          onClick={() =>
            editor.chain().focus().toggleHighlight({ color: '#FEF08A' }).run()
          }
          active={editor.isActive('highlight')}
          title="Tô nền vàng nổi bật"
        >
          <LuHighlighter className="w-3.5 h-3.5" />
        </ToolbarBtn>
      </div>

      {/* Row 2: Formatting, Headings, Alignment, Lists, Media */}
      <div className="bg-page-bg/60 border-b border-border-subtle px-2.5 py-1.5 flex flex-wrap items-center">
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
          title="Chèn ảnh minh họa (Upload / URL)"
        >
          <LuImage className="w-3.5 h-3.5" />
        </ToolbarBtn>
        <ToolbarBtn
          onClick={() => openPopover('video')}
          active={popoverMode === 'video'}
          title="Chèn video (Upload MP4 / URL)"
        >
          <LuVideo className="w-3.5 h-3.5" />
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
          {popoverMode === 'video' && (
            <>
              <label
                htmlFor="tiptap-inline-video-upload"
                className="h-8 px-3 rounded bg-[#1F5B37] hover:bg-[#174429] text-white font-bold inline-flex items-center cursor-pointer mr-2 flex-shrink-0"
              >
                <LuUpload className="w-3.5 h-3.5 mr-1.5" />
                <span>{uploadingImage ? 'Đang tải...' : 'Tải video từ máy'}</span>
              </label>
              <input
                id="tiptap-inline-video-upload"
                type="file"
                accept="video/mp4,video/webm,video/quicktime,video/*"
                onChange={handleUploadInlineVideo}
                className="hidden"
              />
            </>
          )}
          <span className="font-bold text-primary-dark mr-2 flex-shrink-0">
            {popoverMode === 'image' || popoverMode === 'video'
              ? 'hoặc URL:'
              : 'URL liên kết:'}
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
                ? '/uploads/articles/... hoặc https://...'
                : popoverMode === 'video'
                  ? '/uploads/articles/video.mp4 hoặc https://...'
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
