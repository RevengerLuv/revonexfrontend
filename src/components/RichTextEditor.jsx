// [file name]: RichTextEditor.jsx
import React, { useState, useRef, useEffect } from 'react';
import {
  Bold, Italic, Underline,
  Link, Code, Type, Palette,
  List, ListOrdered, AlignLeft,
  AlignCenter, AlignRight, Paperclip,
  Smile, Image, Video, Eye
} from 'lucide-react';
import { motion } from 'framer-motion';

const RichTextEditor = ({
  content = '',  // Change prop name to content
  onChange = () => { },
  placeholder = 'Start typing...',
  compact = false
}) => {
  const [editorContent, setEditorContent] = useState(content); // Use internal state
  const [isBold, setIsBold] = useState(false);
  const [isItalic, setIsItalic] = useState(false);
  const [isUnderline, setIsUnderline] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showLinkInput, setShowLinkInput] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [linkText, setLinkText] = useState('');
  const [showPreview, setShowPreview] = useState(false);
  const editorRef = useRef(null);

  const colors = [
    '#FFFFFF', '#EF4444', '#F97316', '#F59E0B',
    '#10B981', '#3B82F6', '#8B5CF6', '#EC4899',
    '#6B7280', '#000000'
  ];

  const formats = [
    { icon: <Bold className="w-4 h-4" />, action: 'bold', tooltip: 'Bold (Ctrl+B)' },
    { icon: <Italic className="w-4 h-4" />, action: 'italic', tooltip: 'Italic (Ctrl+I)' },
    { icon: <Underline className="w-4 h-4" />, action: 'underline', tooltip: 'Underline (Ctrl+U)' },
    { icon: <List className="w-4 h-4" />, action: 'insertUnorderedList', tooltip: 'Bullet List' },
    { icon: <ListOrdered className="w-4 h-4" />, action: 'insertOrderedList', tooltip: 'Numbered List' },
    { icon: <Link className="w-4 h-4" />, action: 'createLink', tooltip: 'Insert Link' },
    { icon: <Code className="w-4 h-4" />, action: 'code', tooltip: 'Code Block' },
    { icon: <AlignLeft className="w-4 h-4" />, action: 'justifyLeft', tooltip: 'Align Left' },
    { icon: <AlignCenter className="w-4 h-4" />, action: 'justifyCenter', tooltip: 'Align Center' },
    { icon: <AlignRight className="w-4 h-4" />, action: 'justifyRight', tooltip: 'Align Right' },
  ];

  const handleFormat = (action) => {
    const editor = editorRef.current;
    if (!editor) return;

    editor.focus();
    document.execCommand(action, false, null);
    updateContent();
  };

  const handleColorChange = (color) => {
    const editor = editorRef.current;
    if (!editor) return;

    editor.focus();
    document.execCommand('foreColor', false, color);
    setShowColorPicker(false);
    updateContent();
  };

  const handleLinkInsert = () => {
    if (!linkUrl.trim()) return;

    const editor = editorRef.current;
    if (!editor) return;

    editor.focus();
    const selectedText = window.getSelection().toString();
    const link = linkText || selectedText || linkUrl;

    document.execCommand('createLink', false, linkUrl);
    setShowLinkInput(false);
    setLinkUrl('');
    setLinkText('');
    updateContent();
  };

  const updateContent = () => {
    if (editorRef.current && typeof onChange === 'function') {
      const newContent = editorRef.current.innerHTML;
      setEditorContent(newContent);
      onChange(newContent);
    }
  };

  useEffect(() => {
    if (editorRef.current && content !== undefined && content !== editorRef.current.innerHTML) {
      editorRef.current.innerHTML = content || '';
      setEditorContent(content || '');
    }
  }, [content]);

  // Character count
  const charCount = editorContent.replace(/<[^>]*>/g, '').length;
  const wordCount = editorContent.replace(/<[^>]*>/g, '').split(/\s+/).filter(Boolean).length;

  return (
    <div className={`border border-gray-800 rounded-xl overflow-hidden ${compact ? '' : 'bg-gray-900/30'}`}>
      {/* Toolbar */}
      <div className="border-b border-gray-800 p-3 bg-gray-900/50">
        <div className="flex flex-wrap items-center gap-1">
          {/* Formatting Buttons */}
          {formats.map((format, index) => (
            <motion.button
              key={index}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              type="button"
              onClick={() => handleFormat(format.action)}
              className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors relative group"
              title={format.tooltip}
            >
              {format.icon}
              <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-800 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                {format.tooltip}
              </div>
            </motion.button>
          ))}

          {/* Color Picker */}
          <div className="relative">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              type="button"
              onClick={() => setShowColorPicker(!showColorPicker)}
              className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
              title="Text Color"
            >
              <Palette className="w-4 h-4" />
            </motion.button>

            {showColorPicker && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute top-full left-0 mt-1 p-3 bg-gray-800 border border-gray-700 rounded-xl shadow-2xl z-50"
              >
                <div className="grid grid-cols-5 gap-2">
                  {colors.map(color => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => handleColorChange(color)}
                      className="w-6 h-6 rounded border border-gray-700 hover:scale-110 transition-transform"
                      style={{ backgroundColor: color }}
                      title={color}
                    />
                  ))}
                </div>
                <div className="mt-3">
                  <input
                    type="color"
                    onChange={(e) => handleColorChange(e.target.value)}
                    className="w-full h-8 rounded cursor-pointer"
                  />
                </div>
              </motion.div>
            )}
          </div>

          {/* Link Input */}
          <div className="relative">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              type="button"
              onClick={() => setShowLinkInput(!showLinkInput)}
              className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
              title="Insert Link"
            >
              <Link className="w-4 h-4" />
            </motion.button>

            {showLinkInput && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute top-full left-0 mt-1 p-4 bg-gray-800 border border-gray-700 rounded-xl shadow-2xl z-50 w-64"
              >
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">URL</label>
                    <input
                      type="url"
                      value={linkUrl}
                      onChange={(e) => setLinkUrl(e.target.value)}
                      placeholder="https://example.com"
                      className="w-full px-3 py-2 bg-gray-700/50 border border-gray-600 rounded-lg text-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Text (optional)</label>
                    <input
                      type="text"
                      value={linkText}
                      onChange={(e) => setLinkText(e.target.value)}
                      placeholder="Link text"
                      className="w-full px-3 py-2 bg-gray-700/50 border border-gray-600 rounded-lg text-white text-sm"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleLinkInsert}
                      className="flex-1 px-3 py-2 bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg text-sm hover:opacity-90 transition-opacity"
                    >
                      Insert
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowLinkInput(false)}
                      className="px-3 py-2 bg-gray-700 rounded-lg text-sm hover:bg-gray-600 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </div>

          {/* Media Buttons */}
          <div className="flex items-center gap-1 ml-2 pl-2 border-l border-gray-800">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              type="button"
              className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
              title="Insert Image"
            >
              <Image className="w-4 h-4" />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              type="button"
              className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
              title="Insert Video"
            >
              <Video className="w-4 h-4" />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              type="button"
              className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
              title="Insert Emoji"
            >
              <Smile className="w-4 h-4" />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              type="button"
              className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
              title="Attach File"
            >
              <Paperclip className="w-4 h-4" />
            </motion.button>
          </div>

          {/* Preview Toggle */}
          {!compact && (
            <div className="ml-auto">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                type="button"
                onClick={() => setShowPreview(!showPreview)}
                className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors flex items-center gap-2"
              >
                <Eye className="w-4 h-4" />
                <span className="text-sm">{showPreview ? 'Edit' : 'Preview'}</span>
              </motion.button>
            </div>
          )}
        </div>
      </div>

      {/* Editor Content */}
      <div className="relative">
        {showPreview ? (
          <div
            className="p-4 min-h-[200px] bg-gray-900/20 prose prose-invert max-w-none"
            dangerouslySetInnerHTML={{ __html: editorContent }}
          />
        ) : (
          <div
            ref={editorRef}
            contentEditable
            className="p-4 min-h-[200px] text-white outline-none focus:outline-none"
            onInput={updateContent}
            onBlur={updateContent}
            data-placeholder={placeholder}
            suppressContentEditableWarning
          />
        )}

        {!editorContent && !showPreview && (
          <div className="absolute top-4 left-4 pointer-events-none text-gray-500">
            {placeholder}
          </div>
        )}
      </div>

      {/* Character Count */}
      <div className="border-t border-gray-800 px-4 py-2 text-xs text-gray-500 bg-gray-900/50">
        <div className="flex justify-between">
          <span>Characters: {charCount}</span>
          <span>Words: {wordCount}</span>
        </div>
      </div>
    </div>
  );
};

export default RichTextEditor;