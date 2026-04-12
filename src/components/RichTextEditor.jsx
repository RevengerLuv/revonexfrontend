// [file name]: RichTextEditor.jsx
import React, { useState, useRef, useEffect } from 'react';
import {
  Bold, Italic, Underline,
  Link, Code, Type, Palette,
  List, ListOrdered, AlignLeft,
  AlignCenter, AlignRight, Paperclip,
  Smile, Image, Video, Eye,
  Heading1, Heading2, Quote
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

  // Link State
  const [showLinkInput, setShowLinkInput] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [linkText, setLinkText] = useState('');

  // Media State
  const [showMediaInput, setShowMediaInput] = useState(false);
  const [mediaType, setMediaType] = useState('image'); // 'image' or 'video'
  const [mediaUrl, setMediaUrl] = useState('');
  const [mediaAlt, setMediaAlt] = useState('');

  const [showPreview, setShowPreview] = useState(false);
  const editorRef = useRef(null);

  // To keep track of cursor position when clicking toolbar buttons
  const [savedSelection, setSavedSelection] = useState(null);

  // Helper to save selection
  const saveSelection = () => {
    if (window.getSelection) {
      const sel = window.getSelection();
      if (sel.getRangeAt && sel.rangeCount) {
        setSavedSelection(sel.getRangeAt(0));
      }
    }
  };

  // Helper to restore selection
  const restoreSelection = () => {
    if (savedSelection && window.getSelection) {
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(savedSelection);
    } else if (editorRef.current) {
      // Fallback to end of editor if no selection
      const range = document.createRange();
      const sel = window.getSelection();
      range.selectNodeContents(editorRef.current);
      range.collapse(false);
      sel.removeAllRanges();
      sel.addRange(range);
    }
  };

  const colors = [
    '#FFFFFF', '#EF4444', '#F97316', '#F59E0B',
    '#10B981', '#3B82F6', '#8B5CF6', '#EC4899',
    '#6B7280', '#000000'
  ];

  const formats = [
    { icon: <Bold className="w-4 h-4" />, action: 'bold', tooltip: 'Bold (Ctrl+B)' },
    { icon: <Italic className="w-4 h-4" />, action: 'italic', tooltip: 'Italic (Ctrl+I)' },
    { icon: <Underline className="w-4 h-4" />, action: 'underline', tooltip: 'Underline (Ctrl+U)' },
    { icon: <Heading1 className="w-4 h-4" />, action: 'formatBlock', value: 'H1', tooltip: 'Heading 1' },
    { icon: <Heading2 className="w-4 h-4" />, action: 'formatBlock', value: 'H2', tooltip: 'Heading 2' },
    { icon: <Quote className="w-4 h-4" />, action: 'formatBlock', value: 'BLOCKQUOTE', tooltip: 'Blockquote' },
    { icon: <List className="w-4 h-4" />, action: 'insertUnorderedList', tooltip: 'Bullet List' },
    { icon: <ListOrdered className="w-4 h-4" />, action: 'insertOrderedList', tooltip: 'Numbered List' },
    { icon: <Code className="w-4 h-4" />, action: 'code', tooltip: 'Code Block' },
    { icon: <AlignLeft className="w-4 h-4" />, action: 'justifyLeft', tooltip: 'Align Left' },
    { icon: <AlignCenter className="w-4 h-4" />, action: 'justifyCenter', tooltip: 'Align Center' },
    { icon: <AlignRight className="w-4 h-4" />, action: 'justifyRight', tooltip: 'Align Right' },
  ];

  const handleFormat = (action, value = null) => {
    const editor = editorRef.current;
    if (!editor) return;

    editor.focus();

    // Specially handle code blocks to use actual tags instead of inline styles
    if (action === 'code') {
      document.execCommand('formatBlock', false, 'PRE');
    } else {
      document.execCommand(action, false, value);
    }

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
    restoreSelection();

    const selection = window.getSelection();

    // If there's text selected, creating a link around it
    if (!selection.isCollapsed) {
      // execCommand('createLink') can sometimes inject "null" if it triggers prompt fallback. 
      // Best approach is a raw insert if possible, or force focus.
      const range = selection.getRangeAt(0);
      const a = document.createElement('a');
      a.href = linkUrl;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.style.color = "#3b82f6";
      a.style.textDecoration = "underline";
      a.appendChild(range.extractContents());
      range.insertNode(a);
    } else {
      // If no text selected, just insert the link with the provided text or URL itself as text
      const textToDisplay = linkText.trim() ? linkText : linkUrl;
      const aSnippet = `&nbsp;<a href="${linkUrl}" target="_blank" rel="noopener noreferrer" style="color: #3b82f6; text-decoration: underline;">${textToDisplay}</a>&nbsp;`;
      document.execCommand('insertHTML', false, aSnippet);
    }

    setShowLinkInput(false);
    setLinkUrl('');
    setLinkText('');
    updateContent();
  };

  const handleMediaInsert = () => {
    if (!mediaUrl.trim()) return;

    const editor = editorRef.current;
    if (!editor) return;

    editor.focus();
    restoreSelection();

    if (mediaType === 'image') {
      // Adding draggable and contenteditable attributes allows moving the element
      const imgSnippet = `&nbsp;<span contenteditable="false" style="display: inline-block; max-width: 100%; margin: 10px 0;"><img src="${mediaUrl}" alt="${mediaAlt}" draggable="true" style="max-width: 100%; height: auto; border-radius: 8px; cursor: move;" /></span>&nbsp;`;
      document.execCommand('insertHTML', false, imgSnippet);
    } else if (mediaType === 'video') {
      // Very basic YouTube/Vimeo embed detection or fallback to standard iframe
      let embedUrl = mediaUrl;
      if (mediaUrl.includes('youtube.com/watch?v=')) {
        const videoId = mediaUrl.split('v=')[1].split('&')[0];
        embedUrl = `https://www.youtube.com/embed/${videoId}`;
      } else if (mediaUrl.includes('youtu.be/')) {
        const videoId = mediaUrl.split('youtu.be/')[1].split('?')[0];
        embedUrl = `https://www.youtube.com/embed/${videoId}`;
      }

      const videoSnippet = `
        &nbsp;<div contenteditable="false" draggable="true" style="position: relative; padding-bottom: 56.25%; height: 0; overflow: hidden; margin: 15px 0; border-radius: 8px; background: #000; cursor: move; max-width: 100%;">
          <iframe src="${embedUrl}" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
        </div><p><br/></p>
      `;
      document.execCommand('insertHTML', false, videoSnippet);
    }

    setShowMediaInput(false);
    setMediaUrl('');
    setMediaAlt('');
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
  const charCount = editorContent ? editorContent.replace(/<[^>]*>/g, '').length : 0;
  const wordCount = editorContent ? editorContent.replace(/<[^>]*>/g, '').split(/\s+/).filter(Boolean).length : 0;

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
              onClick={() => handleFormat(format.action, format.value)}
              className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors relative group"
              title={format.tooltip}
            >
              {format.icon}
              <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-800 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10 pointer-events-none">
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
              onMouseDown={(e) => { e.preventDefault(); saveSelection(); }}
              onClick={() => { setShowColorPicker(!showColorPicker); setShowLinkInput(false); setShowMediaInput(false); }}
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
              onMouseDown={(e) => { e.preventDefault(); saveSelection(); }}
              onClick={() => { setShowLinkInput(!showLinkInput); setShowColorPicker(false); setShowMediaInput(false); }}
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
                  <div className="flex gap-2 border-t border-gray-700 mt-2 pt-2">
                    <button
                      type="button"
                      onClick={handleLinkInsert}
                      className="flex-1 px-3 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-white text-sm hover:opacity-90 transition-opacity"
                    >
                      Insert
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowLinkInput(false)}
                      className="px-3 py-2 bg-gray-700 text-white rounded-lg text-sm hover:bg-gray-600 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </div>

          {/* Media Buttons */}
          <div className="relative flex items-center gap-1 ml-2 pl-2 border-l border-gray-800">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              type="button"
              onMouseDown={(e) => { e.preventDefault(); saveSelection(); }}
              onClick={() => { setMediaType('image'); setShowMediaInput(t => mediaType === 'image' ? !t : true); setShowLinkInput(false); setShowColorPicker(false); }}
              className={`p-2 rounded-lg transition-colors ${showMediaInput && mediaType === 'image' ? 'bg-gray-800 text-white' : 'text-gray-400 hover:text-white hover:bg-gray-800'}`}
              title="Insert Image by URL"
            >
              <Image className="w-4 h-4" />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              type="button"
              onMouseDown={(e) => { e.preventDefault(); saveSelection(); }}
              onClick={() => { setMediaType('video'); setShowMediaInput(t => mediaType === 'video' ? !t : true); setShowLinkInput(false); setShowColorPicker(false); }}
              className={`p-2 rounded-lg transition-colors ${showMediaInput && mediaType === 'video' ? 'bg-gray-800 text-white' : 'text-gray-400 hover:text-white hover:bg-gray-800'}`}
              title="Embed YouTube/Vimeo Video"
            >
              <Video className="w-4 h-4" />
            </motion.button>

            {/* Media Popover */}
            {showMediaInput && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute top-full left-0 mt-1 p-4 bg-gray-800 border border-gray-700 rounded-xl shadow-2xl z-50 w-72"
              >
                <div className="space-y-3">
                  <div className="text-sm font-medium text-white mb-2 pb-2 border-b border-gray-700">
                    Insert {mediaType === 'image' ? 'Image' : 'Video'} URL
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">{mediaType === 'image' ? 'Image URL' : 'YouTube/Vimeo Embed URL'}</label>
                    <input
                      type="url"
                      value={mediaUrl}
                      onChange={(e) => setMediaUrl(e.target.value)}
                      placeholder={mediaType === 'image' ? "https://example.com/image.jpg" : "https://youtube.com/watch?v=..."}
                      className="w-full px-3 py-2 bg-gray-700/50 border border-gray-600 rounded-lg text-white text-sm"
                    />
                  </div>
                  {mediaType === 'image' && (
                    <div>
                      <label className="block text-xs text-gray-400 mb-1">Alt text (for SEO & Accessibility)</label>
                      <input
                        type="text"
                        value={mediaAlt}
                        onChange={(e) => setMediaAlt(e.target.value)}
                        placeholder="Describe the image..."
                        className="w-full px-3 py-2 bg-gray-700/50 border border-gray-600 rounded-lg text-white text-sm"
                      />
                    </div>
                  )}
                  <div className="flex gap-2 pt-2 border-t border-gray-700 mt-2">
                    <button
                      type="button"
                      onClick={handleMediaInsert}
                      className="flex-1 px-3 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm text-white font-medium transition-colors"
                    >
                      Insert
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowMediaInput(false)}
                      className="px-3 py-2 bg-gray-700 text-white rounded-lg text-sm hover:bg-gray-600 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              type="button"
              className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
              title="Insert Emoji"
            >
              <Smile className="w-4 h-4" />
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
        <div
          className={`p-4 min-h-[400px] bg-gray-900/20 prose prose-invert max-w-none ${!showPreview ? 'hidden' : ''}`}
          dangerouslySetInnerHTML={{ __html: editorContent }}
        />
        <div
          ref={editorRef}
          contentEditable
          className={`p-5 min-h-[400px] text-white outline-none focus:outline-none bg-[#1a1c23] shadow-inner text-base leading-relaxed ${showPreview ? 'hidden' : ''}`}
          onInput={updateContent}
          onBlur={updateContent}
          data-placeholder={placeholder}
          suppressContentEditableWarning
        />

        {!editorContent && !showPreview && (
          <div className="absolute top-5 left-5 pointer-events-none text-gray-500 text-base">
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
