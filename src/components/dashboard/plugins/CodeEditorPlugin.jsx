import React, { useState, useEffect, useRef, useCallback } from 'react';
import Editor, { DiffEditor, loader } from '@monaco-editor/react';

// Configure stable Monaco editor CDN to prevent web worker script loading issues
loader.config({
  paths: {
    vs: 'https://cdn.jsdelivr.net/npm/monaco-editor@0.44.0/min/vs',
  },
});
import { motion, AnimatePresence } from 'framer-motion';
import {
  Code2, Save, Upload, Undo2, Redo2, AlignLeft, Eye, EyeOff,
  GitCompare, ChevronRight, ChevronDown, Layers, AlertTriangle,
  Check, X, RefreshCw, Loader2, FileCode
} from 'lucide-react';
import toast from 'react-hot-toast';
import apiService from '../../../services/api';
import TemplatePreview from './shared/TemplatePreview';
import { detectSections } from '../../../utils/sectionDetector';

const CodeEditorPlugin = ({ store }) => {
  const editorRef = useRef(null);
  const monacoRef = useRef(null);
  const autoSaveTimer = useRef(null);

  // Code state
  const [draftCode, setDraftCode] = useState('');
  const [publishedCode, setPublishedCode] = useState('');
  const [lastSavedDraft, setLastSavedDraft] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);

  // UI state
  const [isDirty, setIsDirty] = useState(false);
  const [showDiff, setShowDiff] = useState(false);
  const [showSections, setShowSections] = useState(false);
  const [sections, setSections] = useState([]);
  const [highlightedSection, setHighlightedSection] = useState(null);
  const [showPublishDialog, setShowPublishDialog] = useState(false);
  const [showDiscardDialog, setShowDiscardDialog] = useState(false);
  const [renderError, setRenderError] = useState(null);
  const [status, setStatus] = useState('published'); // published | draft | dirty
  const [lastAutoSave, setLastAutoSave] = useState(null);

  const storeId = store?._id || store?.id;

  // ── Load template code on mount ──
  useEffect(() => {
    if (!storeId) return;
    let cancelled = false;

    async function loadCode() {
      try {
        setLoading(true);
        const res = await apiService.get(`/api/template-code/${storeId}`);
        const data = res?.data?.data || res?.data;

        if (!cancelled && data) {
          const draft = data.draftCode || data.publishedCode || '';
          const published = data.publishedCode || '';
          setDraftCode(draft);
          setPublishedCode(published);
          setLastSavedDraft(draft);
          setStatus(draft !== published ? 'draft' : 'published');
        }
      } catch (err) {
        console.error('[CodeEditor] Load error:', err);
        toast.error('Failed to load template code');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadCode();
    return () => { cancelled = true; };
  }, [storeId]);

  // ── Detect sections when code changes ──
  useEffect(() => {
    const detected = detectSections(draftCode);
    setSections(detected);
  }, [draftCode]);

  // ── Track dirty state ──
  useEffect(() => {
    const dirty = draftCode !== lastSavedDraft;
    setIsDirty(dirty);
    if (dirty && status === 'published') setStatus('dirty');
    else if (!dirty && draftCode !== publishedCode) setStatus('draft');
    else if (!dirty) setStatus('published');
  }, [draftCode, lastSavedDraft, publishedCode, status]);

  // ── Auto-save every 30s ──
  useEffect(() => {
    if (!isDirty || !storeId) return;

    autoSaveTimer.current = setInterval(async () => {
      try {
        await apiService.put(`/api/template-code/${storeId}/draft`, { code: draftCode });
        setLastSavedDraft(draftCode);
        setLastAutoSave(new Date());
        setStatus(draftCode !== publishedCode ? 'draft' : 'published');
      } catch (err) {
        console.warn('[CodeEditor] Auto-save failed:', err);
      }
    }, 30000);

    return () => clearInterval(autoSaveTimer.current);
  }, [isDirty, draftCode, storeId, publishedCode]);

  // ── Warn on navigate away ──
  useEffect(() => {
    const handler = (e) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = 'You have unsaved changes. Are you sure you want to leave?';
      }
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [isDirty]);

  // ── Monaco mount handler ──
  const handleEditorMount = useCallback((editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;

    // Configure JSX support
    monaco.languages.typescript.javascriptDefaults.setCompilerOptions({
      jsx: monaco.languages.typescript.JsxEmit.React,
      jsxFactory: 'React.createElement',
      allowJs: true,
      allowNonTsExtensions: true,
      target: monaco.languages.typescript.ScriptTarget.Latest,
      moduleResolution: monaco.languages.typescript.ModuleResolutionKind.NodeJs,
    });

    monaco.languages.typescript.javascriptDefaults.setDiagnosticsOptions({
      noSemanticValidation: true,
      noSyntaxValidation: false,
    });

    // Add React type stubs
    monaco.languages.typescript.javascriptDefaults.addExtraLib(
      `declare module 'react' {
        export function useState<T>(init: T): [T, (v: T) => void];
        export function useEffect(fn: () => void, deps?: any[]): void;
        export function useCallback<T>(fn: T, deps: any[]): T;
        export function useMemo<T>(fn: () => T, deps: any[]): T;
        export function useRef<T>(init?: T): { current: T };
        export const Fragment: any;
        export function createElement(...args: any[]): any;
        export default { useState, useEffect, useCallback, useMemo, useRef, Fragment, createElement };
      }`,
      'react.d.ts'
    );

    // Keyboard shortcuts
    editor.addAction({
      id: 'save-draft',
      label: 'Save Draft',
      keybindings: [monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS],
      run: () => saveDraft(),
    });

    editor.addAction({
      id: 'publish',
      label: 'Publish',
      keybindings: [monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.KeyS],
      run: () => setShowPublishDialog(true),
    });

    editor.addAction({
      id: 'format-code',
      label: 'Format Code',
      keybindings: [monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.KeyP],
      run: () => formatCode(),
    });
  }, []);

  // ── Save Draft ──
  const saveDraft = useCallback(async () => {
    if (!storeId || saving) return;
    try {
      setSaving(true);
      await apiService.put(`/api/template-code/${storeId}/draft`, { code: draftCode });
      setLastSavedDraft(draftCode);
      setStatus(draftCode !== publishedCode ? 'draft' : 'published');
      toast.success('Draft saved', { icon: '💾', duration: 2000 });
    } catch (err) {
      toast.error('Failed to save draft');
    } finally {
      setSaving(false);
    }
  }, [storeId, draftCode, publishedCode, saving]);

  // ── Publish ──
  const publishCode = useCallback(async () => {
    if (!storeId || publishing) return;
    try {
      setPublishing(true);
      // Always save the current draft to DB first, so publish copies the latest code
      await apiService.put(`/api/template-code/${storeId}/draft`, { code: draftCode });
      setLastSavedDraft(draftCode);
      // Now publish (copies draftCode → publishedCode in DB)
      await apiService.post(`/api/template-code/${storeId}/publish`);
      setPublishedCode(draftCode);
      setStatus('published');
      setShowPublishDialog(false);
      toast.success('Published! Changes are now live.', { icon: '🚀', duration: 3000 });
    } catch (err) {
      toast.error('Failed to publish');
    } finally {
      setPublishing(false);
    }
  }, [storeId, draftCode, publishing]);

  // ── Discard Changes ──
  const discardChanges = useCallback(() => {
    setDraftCode(publishedCode);
    setLastSavedDraft(publishedCode);
    setStatus('published');
    setShowDiscardDialog(false);
    toast.success('Changes discarded', { icon: '↩️' });
  }, [publishedCode]);

  // ── Format Code ──
  const formatCode = useCallback(async () => {
    try {
      const prettier = await import('prettier/standalone');
      const babelParser = await import('prettier/plugins/babel');
      const estreePlugin = await import('prettier/plugins/estree');

      const formatted = await prettier.format(draftCode, {
        parser: 'babel',
        plugins: [babelParser.default || babelParser, estreePlugin.default || estreePlugin],
        printWidth: 100,
        tabWidth: 2,
        semi: true,
        singleQuote: true,
        jsxSingleQuote: false,
        trailingComma: 'es5',
      });

      setDraftCode(formatted);
      toast.success('Code formatted', { icon: '✨', duration: 2000 });
    } catch (err) {
      console.error('[CodeEditor] Format error:', err);
      toast.error('Format failed: ' + (err.message || '').slice(0, 100));
    }
  }, [draftCode]);

  // ── Section click from preview ──
  const handleSectionClick = useCallback((sectionId) => {
    setHighlightedSection(sectionId);
    if (!editorRef.current) return;

    const model = editorRef.current.getModel();
    if (!model) return;

    // Search for section in code
    const patterns = [
      `data-section-id="${sectionId}"`,
      `className.*${sectionId}`,
      `id="${sectionId}"`,
    ];

    for (const pattern of patterns) {
      const matches = model.findMatches(pattern, false, true, false, null, true);
      if (matches.length > 0) {
        const match = matches[0];
        editorRef.current.revealLineInCenter(match.range.startLineNumber);
        editorRef.current.setSelection(match.range);
        editorRef.current.focus();
        break;
      }
    }
  }, []);

  // ── Section navigator click ──
  const scrollToSection = useCallback((sectionId) => {
    setHighlightedSection(sectionId);
    handleSectionClick(sectionId);
  }, [handleSectionClick]);

  // ── Render error from preview ──
  const handleRenderError = useCallback((error) => {
    setRenderError(error);
    // Try to highlight error line in editor
    if (editorRef.current && monacoRef.current && error) {
      const lineMatch = error.match(/line\s+(\d+)/i) || error.match(/\((\d+):\d+\)/);
      if (lineMatch) {
        const line = parseInt(lineMatch[1]);
        const monaco = monacoRef.current;
        const model = editorRef.current.getModel();
        if (model) {
          monaco.editor.setModelMarkers(model, 'preview-error', [{
            startLineNumber: line,
            startColumn: 1,
            endLineNumber: line,
            endColumn: model.getLineMaxColumn(line),
            message: error,
            severity: monaco.MarkerSeverity.Error,
          }]);
        }
      }
    }
  }, []);

  // ── Clear markers on successful render ──
  const handleRenderSuccess = useCallback(() => {
    setRenderError(null);
    if (editorRef.current && monacoRef.current) {
      const model = editorRef.current.getModel();
      if (model) {
        monacoRef.current.editor.setModelMarkers(model, 'preview-error', []);
      }
    }
  }, []);

  // Status badge
  const statusConfig = {
    published: { label: 'Published', color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' },
    draft: { label: 'Draft', color: 'bg-amber-500/20 text-amber-400 border-amber-500/30' },
    dirty: { label: 'Unsaved', color: 'bg-red-500/20 text-red-400 border-red-500/30' },
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-80px)] bg-gray-950">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 text-indigo-400 animate-spin" />
          <p className="text-gray-400 text-sm">Loading editor...</p>
        </div>
      </div>
    );
  }

  const currentStatus = statusConfig[status];

  return (
    <div className="flex flex-col h-[calc(100vh-80px)] bg-gray-950 overflow-hidden">
      {/* ── Toolbar ── */}
      <div className="flex items-center justify-between px-4 py-2 bg-gray-900/80 border-b border-gray-800/60 backdrop-blur-sm shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Code2 className="w-5 h-5 text-indigo-400" />
            <span className="text-sm font-semibold text-white">Code Editor</span>
          </div>
          <span className="text-xs text-gray-500">|</span>
          <span className="text-xs text-gray-400 truncate max-w-[200px]">{store?.storeName || 'Store'}</span>
          <span className={`text-xs px-2 py-0.5 rounded-full border ${currentStatus.color}`}>
            {currentStatus.label}
          </span>
          {isDirty && <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" title="Unsaved changes" />}
          {lastAutoSave && (
            <span className="text-[10px] text-gray-600">
              Auto-saved {lastAutoSave.toLocaleTimeString()}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {/* Undo */}
          <ToolbarBtn icon={Undo2} title="Undo (Ctrl+Z)" onClick={() => editorRef.current?.trigger('keyboard', 'undo')} />
          {/* Redo */}
          <ToolbarBtn icon={Redo2} title="Redo (Ctrl+Y)" onClick={() => editorRef.current?.trigger('keyboard', 'redo')} />
          <div className="w-px h-5 bg-gray-700 mx-1" />
          {/* Format */}
          <ToolbarBtn icon={AlignLeft} title="Format (Ctrl+Shift+P)" onClick={formatCode} />
          {/* Diff */}
          <ToolbarBtn icon={GitCompare} title="Show Changes" onClick={() => setShowDiff(!showDiff)} active={showDiff} />
          {/* Sections */}
          <ToolbarBtn icon={Layers} title="Section Navigator" onClick={() => setShowSections(!showSections)} active={showSections} />
          <div className="w-px h-5 bg-gray-700 mx-1" />
          {/* Discard */}
          <button
            onClick={() => setShowDiscardDialog(true)}
            disabled={status === 'published'}
            className="px-3 py-1.5 text-xs font-medium rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            Discard
          </button>
          {/* Save Draft */}
          <button
            onClick={saveDraft}
            disabled={!isDirty || saving}
            className="px-3 py-1.5 text-xs font-medium rounded-lg bg-gray-800 text-gray-300 hover:bg-gray-700 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all flex items-center gap-1.5"
          >
            {saving ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />}
            Save Draft
          </button>
          {/* Publish */}
          <button
            onClick={() => setShowPublishDialog(true)}
            className="px-4 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-500 transition-all flex items-center gap-1.5 shadow-lg shadow-emerald-600/20"
          >
            <Upload className="w-3 h-3" />
            Publish
          </button>
        </div>
      </div>

      {/* ── Main Content ── */}
      <div className="flex flex-1 overflow-hidden">
        {/* Section Navigator */}
        <AnimatePresence>
          {showSections && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 200, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="bg-gray-900 border-r border-gray-800 overflow-y-auto shrink-0"
            >
              <div className="p-3">
                <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Sections</h3>
                {sections.length === 0 ? (
                  <p className="text-xs text-gray-600 italic">No sections detected</p>
                ) : (
                  <div className="space-y-1">
                    {sections.map(id => (
                      <button
                        key={id}
                        onClick={() => scrollToSection(id)}
                        className={`w-full text-left px-2.5 py-1.5 rounded-md text-xs transition-all ${
                          highlightedSection === id
                            ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
                            : 'text-gray-400 hover:text-white hover:bg-gray-800'
                        }`}
                      >
                        <span className="capitalize">{id.replace(/[-_]/g, ' ')}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Editor Panel (55%) */}
        <div className="flex-[55] min-w-0 relative">
          {showDiff ? (
            <DiffEditor
              original={publishedCode}
              modified={draftCode}
              language="javascript"
              theme="vs-dark"
              options={{
                readOnly: false,
                fontSize: 14,
                fontFamily: "'JetBrains Mono', 'Fira Code', 'Consolas', monospace",
                fontLigatures: true,
                minimap: { enabled: false },
                renderSideBySide: true,
                scrollBeyondLastLine: false,
              }}
              onMount={(editor) => {
                const modEditor = editor.getModifiedEditor();
                modEditor.onDidChangeModelContent(() => {
                  setDraftCode(modEditor.getValue());
                });
              }}
            />
          ) : (
            <Editor
              defaultLanguage="javascript"
              value={draftCode}
              theme="vs-dark"
              onChange={(value) => setDraftCode(value || '')}
              onMount={handleEditorMount}
              options={{
                fontSize: 14,
                fontFamily: "'JetBrains Mono', 'Fira Code', 'Consolas', monospace",
                fontLigatures: true,
                lineNumbers: 'on',
                minimap: { enabled: true, scale: 2 },
                wordWrap: 'off',
                autoClosingBrackets: 'always',
                autoClosingQuotes: 'always',
                formatOnPaste: true,
                scrollBeyondLastLine: false,
                smoothScrolling: true,
                cursorBlinking: 'smooth',
                cursorSmoothCaretAnimation: 'on',
                padding: { top: 16 },
                bracketPairColorization: { enabled: true },
                guides: { bracketPairs: true, indentation: true },
              }}
            />
          )}

          {/* Render error bar */}
          {renderError && (
            <div className="absolute bottom-0 left-0 right-0 bg-red-900/90 border-t border-red-700 px-4 py-2 flex items-center gap-2 backdrop-blur-sm">
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
              <p className="text-xs text-red-300 truncate flex-1">{renderError}</p>
              <button onClick={() => setRenderError(null)} className="text-red-400 hover:text-white">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Preview Panel (45%) */}
        <div className="flex-[45] min-w-0 border-l border-gray-800 bg-gray-950 flex flex-col">
          <div className="flex items-center justify-between px-3 py-1.5 bg-gray-900/50 border-b border-gray-800/50 shrink-0">
            <div className="flex items-center gap-2">
              <Eye className="w-3.5 h-3.5 text-gray-500" />
              <span className="text-xs text-gray-500">Live Preview</span>
            </div>
            {renderError && <span className="text-[10px] text-red-400">⚠ Error</span>}
          </div>
          <div className="flex-1 overflow-auto p-2">
            <TemplatePreview
              storeId={storeId}
              liveCode={draftCode}
              scale={0.45}
              onSectionClick={handleSectionClick}
              highlightedSection={highlightedSection}
              style={{ width: '100%', height: '100%', maxWidth: 'none' }}
            />
          </div>
        </div>
      </div>

      {/* ── Publish Confirmation Dialog ── */}
      <AnimatePresence>
        {showPublishDialog && (
          <DialogOverlay onClose={() => setShowPublishDialog(false)}>
            <div className="bg-gray-900 rounded-2xl border border-gray-700 p-6 w-full max-w-md shadow-2xl">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-emerald-600/20 flex items-center justify-center">
                  <Upload className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Publish Changes</h3>
                  <p className="text-xs text-gray-400">This will make your changes live to all visitors. Continue?</p>
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button onClick={() => setShowPublishDialog(false)} className="px-4 py-2 text-sm text-gray-400 hover:text-white rounded-lg hover:bg-gray-800 transition-all">
                  Cancel
                </button>
                <button
                  onClick={publishCode}
                  disabled={publishing}
                  className="px-5 py-2 text-sm font-semibold bg-emerald-600 text-white rounded-lg hover:bg-emerald-500 transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  {publishing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                  Publish Now
                </button>
              </div>
            </div>
          </DialogOverlay>
        )}
      </AnimatePresence>

      {/* ── Discard Confirmation Dialog ── */}
      <AnimatePresence>
        {showDiscardDialog && (
          <DialogOverlay onClose={() => setShowDiscardDialog(false)}>
            <div className="bg-gray-900 rounded-2xl border border-gray-700 p-6 w-full max-w-md shadow-2xl">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-red-600/20 flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-red-400" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Discard Changes?</h3>
                  <p className="text-xs text-gray-400">This will reset the code to the published version. This action cannot be undone.</p>
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button onClick={() => setShowDiscardDialog(false)} className="px-4 py-2 text-sm text-gray-400 hover:text-white rounded-lg hover:bg-gray-800 transition-all">
                  Keep Editing
                </button>
                <button
                  onClick={discardChanges}
                  className="px-5 py-2 text-sm font-semibold bg-red-600 text-white rounded-lg hover:bg-red-500 transition-all"
                >
                  Discard
                </button>
              </div>
            </div>
          </DialogOverlay>
        )}
      </AnimatePresence>
    </div>
  );
};

// ── Small reusable components ──

const ToolbarBtn = ({ icon: Icon, title, onClick, active }) => (
  <button
    onClick={onClick}
    title={title}
    className={`p-1.5 rounded-md transition-all ${
      active
        ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/30'
        : 'text-gray-500 hover:text-white hover:bg-gray-800'
    }`}
  >
    <Icon className="w-4 h-4" />
  </button>
);

const DialogOverlay = ({ children, onClose }) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4"
    onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
  >
    <motion.div
      initial={{ scale: 0.95, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0.95, opacity: 0 }}
    >
      {children}
    </motion.div>
  </motion.div>
);

export default CodeEditorPlugin;
