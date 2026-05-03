import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Sparkles, Send, Undo2, Monitor, Tablet, Smartphone, ExternalLink, Save, Rocket, History, X, ChevronRight, AlertCircle, RefreshCw, Home, Target, ShoppingBag, MessageSquare, HelpCircle, Mail, Footprints, Navigation, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../../services/api';
import TemplatePreview from './shared/TemplatePreview';

const SECTIONS = [
  { id: null, label: 'Entire Template', icon: Home, emoji: '🏠' },
  { id: 'hero', label: 'Hero / Header', icon: Target, emoji: '🎯' },
  { id: 'products', label: 'Product Cards', icon: ShoppingBag, emoji: '🛍️' },
  { id: 'testimonials', label: 'Testimonials', icon: MessageSquare, emoji: '💬' },
  { id: 'faq', label: 'FAQ', icon: HelpCircle, emoji: '❓' },
  { id: 'newsletter', label: 'Newsletter', icon: Mail, emoji: '📧' },
  { id: 'footer', label: 'Footer', icon: Footprints, emoji: '👣' },
  { id: 'navbar', label: 'Navbar', icon: Navigation, emoji: '🧭' },
];

const SUGGESTIONS = [
  "Change the header background to a dark blue gradient",
  "Make the Buy Now buttons larger and green",
  "Add a testimonials section with 3 reviews",
  "Change the font style to something more elegant",
  "Add an announcement banner at the top",
  "Make the product cards have rounded corners",
];

const DEVICES = [
  { id: 'desktop', label: 'Desktop', icon: Monitor, width: 1440 },
  { id: 'tablet', label: 'Tablet', icon: Tablet, width: 768 },
  { id: 'mobile', label: 'Mobile', icon: Smartphone, width: 375 },
];

const AI_MODELS = [
  { id: 'gemini', label: '✨ Gemini Flash (Fast)' },
  { id: 'groq', label: '⚡ Groq Llama3 70B' },
  { id: 'o4-mini', label: '🧠 OpenAI 4o-mini' },
  { id: 'llama-405b', label: '🦙 Meta Llama 405B' },
  { id: 'deepseek-r1', label: '🐋 DeepSeek R1' },
  { id: 'grok-3', label: '✖ Grok 3' },
];

export default function AICustomizePlugin({ store }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedSection, setSelectedSection] = useState(null);
  const [draftCode, setDraftCode] = useState(null);
  const [device, setDevice] = useState('desktop');
  const [rateLimit, setRateLimit] = useState({ used: 0, limit: 20 });
  const [historyOpen, setHistoryOpen] = useState(false);
  const [history, setHistory] = useState([]);
  const [changeStack, setChangeStack] = useState([]);
  const [error, setError] = useState(null);
  const [apiOk, setApiOk] = useState(true);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [selectedModel, setSelectedModel] = useState('gemini');
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  const storeId = store?._id;

  // Load initial draft code
  useEffect(() => {
    if (!storeId) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await api.get(`/api/template-code/${storeId}`);
        if (!cancelled && res.data?.success) {
          setDraftCode(res.data.data?.draftCode || res.data.data?.publishedCode || '');
        }
      } catch { /* ignore */ }
      try {
        const st = await api.get('/api/plugins/ai-customize/status');
        if (!cancelled) setApiOk(st.data?.ok !== false);
      } catch { if (!cancelled) setApiOk(false); }
    })();
    return () => { cancelled = true; };
  }, [storeId]);

  // Auto-scroll messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Load history
  const loadHistory = useCallback(async () => {
    if (!storeId) return;
    try {
      const res = await api.get(`/api/plugins/ai-customize/${storeId}/history`);
      if (res.data?.success) {
        setHistory(res.data.data || []);
        if (res.data.rateLimit) setRateLimit(res.data.rateLimit);
      }
    } catch { /* ignore */ }
  }, [storeId]);

  useEffect(() => { loadHistory(); }, [loadHistory]);

  // Send message
  const sendMessage = async (text) => {
    const msg = (text || input).trim();
    if (!msg || loading || !storeId) return;

    const userMsg = { role: 'user', content: msg, ts: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);
    setError(null);

    try {
      const convHistory = messages.slice(-10).map(m => ({ role: m.role, content: m.content }));
      const res = await api.post(`/api/plugins/ai-customize/${storeId}/chat`, {
        message: msg,
        sectionId: selectedSection,
        conversationHistory: convHistory,
        modelName: selectedModel
      }, { timeout: 180000 }); // 3 minutes for long AI generation

      if (res.data?.success) {
        // Push current code to undo stack
        if (draftCode) setChangeStack(prev => [...prev.slice(-19), draftCode]);
        setDraftCode(res.data.modifiedCode);
        if (res.data.rateLimit) setRateLimit(res.data.rateLimit);

        const aiMsg = {
          role: 'assistant',
          content: res.data.summary || 'Changes applied. You can now publish these changes to your live store.',
          ts: Date.now(),
          canUndo: true,
          canPublish: true
        };
        setMessages(prev => [...prev, aiMsg]);
      } else {
        throw new Error(res.data?.error || 'Request failed');
      }
    } catch (err) {
      const errMsg = err.response?.data?.error || err.message || 'Something went wrong';
      setError(errMsg);
      setMessages(prev => [...prev, { role: 'error', content: errMsg, ts: Date.now() }]);
    } finally {
      setLoading(false);
    }
  };

  // Undo last change
  const undoLast = () => {
    if (changeStack.length === 0) return;
    const prev = changeStack[changeStack.length - 1];
    setChangeStack(s => s.slice(0, -1));
    setDraftCode(prev);
    setMessages(m => [...m, { role: 'system', content: '↩️ Change undone', ts: Date.now() }]);
  };

  // Save draft
  const saveDraft = async () => {
    if (!draftCode || !storeId) return;
    setSaving(true);
    try {
      await api.put(`/api/template-code/${storeId}/draft`, { code: draftCode });
    } catch { /* ignore */ }
    setSaving(false);
  };

  // Publish
  const publish = async () => {
    if (!storeId) return;
    setPublishing(true);
    try {
      if (draftCode) await api.put(`/api/template-code/${storeId}/draft`, { code: draftCode });
      await api.post(`/api/template-code/${storeId}/publish`);
      setMessages(m => [...m, { role: 'system', content: '🚀 Changes published live!', ts: Date.now() }]);
      toast.success('Published! Changes are now live.');
    } catch (err) { 
      toast.error('Failed to publish');
    }
    setPublishing(false);
  };

  // Revert from history
  const revertChange = async (changeId) => {
    try {
      const res = await api.post(`/api/plugins/ai-customize/${storeId}/revert/${changeId}`);
      if (res.data?.success) {
        setDraftCode(res.data.restoredCode);
        setMessages(m => [...m, { role: 'system', content: '↩️ Reverted to previous version', ts: Date.now() }]);
        setHistoryOpen(false);
      }
    } catch { /* ignore */ }
  };

  // Handle key press
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const currentDevice = DEVICES.find(d => d.id === device) || DEVICES[0];
  const storeUrl = store?.slug ? `/${store.slug}` : '#';
  const remaining = Math.max(0, rateLimit.limit - rateLimit.used);

  if (!store) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#9ca3af' }}>
        <p>Select a store to use AI Customize</p>
      </div>
    );
  }

  return (
    <div style={S.root}>
      {/* LEFT PANEL — Chat */}
      <div style={S.left}>
        {/* Header */}
        <div style={S.header}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={S.iconWrap}><Sparkles size={18} color="#a78bfa" /></div>
              <div>
                <h2 style={S.title}>AI Customize</h2>
                <p style={S.subtitle}>{store.storeName}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Section Selector */}
        <div style={S.sectionBar}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 11, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: 1, fontWeight: 600 }}>Target Section</span>
            
            <select 
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              style={S.modelSelect}
            >
              {AI_MODELS.map(m => (
                <option key={m.id} value={m.id}>{m.label}</option>
              ))}
            </select>
          </div>
          <div style={S.sectionGrid}>
            {SECTIONS.map(s => (
              <button key={s.id || 'all'} onClick={() => setSelectedSection(s.id)}
                style={{ ...S.sectionBtn, ...(selectedSection === s.id ? S.sectionActive : {}) }}>
                <span>{s.emoji}</span>
                <span style={{ fontSize: 11 }}>{s.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Messages */}
        <div style={S.messages}>
          {messages.length === 0 && !loading && (
            <div style={S.welcome}>
              <Sparkles size={32} color="#a78bfa" style={{ margin: '0 auto 12px' }} />
              <p style={{ color: '#d1d5db', fontSize: 14, marginBottom: 16, textAlign: 'center' }}>
                Describe any change and watch your store update in real time.
              </p>
              <div style={S.suggestGrid}>
                {SUGGESTIONS.map((s, i) => (
                  <button key={i} onClick={() => setInput(s)} style={S.suggestBtn}>{s}</button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start', marginBottom: 10 }}>
              <div style={{
                ...S.bubble,
                ...(m.role === 'user' ? S.userBubble : m.role === 'error' ? S.errorBubble : m.role === 'system' ? S.systemBubble : S.aiBubble)
              }}>
                {m.role === 'assistant' && <Sparkles size={12} color="#c4b5fd" style={{ flexShrink: 0, marginTop: 2 }} />}
                <div style={{ flex: 1 }}>
                  <p style={{ margin: 0, fontSize: 13, lineHeight: 1.5 }}>{m.content}</p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6 }}>
                    <span style={{ fontSize: 10, opacity: 0.5 }}>{new Date(m.ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    {m.canUndo && (
                      <button onClick={undoLast} style={S.undoBtn}>
                        <Undo2 size={10} /> Undo
                      </button>
                    )}
                    {m.canPublish && (
                      <button onClick={publish} disabled={publishing} style={{ ...S.undoBtn, background: 'rgba(5, 150, 105, 0.2)', color: '#10b981', borderColor: 'rgba(5, 150, 105, 0.4)' }}>
                        {publishing ? <Loader2 size={10} className="animate-spin" /> : <Rocket size={10} />} Publish
                      </button>
                    )}
                  </div>
                </div>
                {m.role === 'error' && (
                  <button onClick={() => sendMessage(messages.filter(x => x.role === 'user').pop()?.content)} style={S.retryBtn}>
                    <RefreshCw size={12} /> Retry
                  </button>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div style={{ display: 'flex', justifyContent: 'flex-start', marginBottom: 10 }}>
              <div style={{ ...S.bubble, ...S.aiBubble, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Loader2 size={14} color="#a78bfa" className="animate-spin" style={{ animation: 'spin 1s linear infinite' }} />
                <span style={{ fontSize: 13, color: '#c4b5fd' }}>Thinking...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div style={S.inputArea}>
          <div style={S.inputRow}>
            <textarea ref={textareaRef} value={input} onChange={e => setInput(e.target.value.slice(0, 500))}
              onKeyDown={handleKeyDown} placeholder="Describe a change..." rows={1} disabled={loading}
              style={S.textarea}
              onInput={e => { e.target.style.height = 'auto'; e.target.style.height = Math.min(e.target.scrollHeight, 96) + 'px'; }}
            />
            <button onClick={() => sendMessage()} disabled={!input.trim() || loading}
              style={{ ...S.sendBtn, opacity: !input.trim() || loading ? 0.4 : 1 }}>
              <Send size={16} />
            </button>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 4px 0' }}>
            <span style={{ fontSize: 10, color: '#6b7280' }}>AI can make mistakes. Always preview before publishing.</span>
            <span style={{ fontSize: 10, color: remaining < 5 ? '#f87171' : '#6b7280' }}>{remaining}/{rateLimit.limit} left</span>
          </div>
        </div>
      </div>

      {/* RIGHT PANEL — Preview */}
      <div style={S.right}>
        {/* Toolbar */}
        <div style={S.toolbar}>
          <div style={{ display: 'flex', gap: 4 }}>
            {DEVICES.map(d => (
              <button key={d.id} onClick={() => setDevice(d.id)}
                style={{ ...S.deviceBtn, ...(device === d.id ? S.deviceActive : {}) }}>
                <d.icon size={14} />
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={() => window.open(storeUrl, '_blank')} style={S.toolBtn}>
              <ExternalLink size={13} /> Open Store
            </button>
            <button onClick={saveDraft} disabled={saving} style={S.toolBtn}>
              <Save size={13} /> {saving ? 'Saving...' : 'Save Draft'}
            </button>
            <button onClick={() => setHistoryOpen(true)} style={S.toolBtn}>
              <History size={13} />
            </button>
            <button onClick={publish} disabled={publishing} style={S.publishBtn}>
              <Rocket size={13} /> {publishing ? 'Publishing...' : 'Publish'}
            </button>
          </div>
        </div>

        {/* Preview */}
        <div style={S.previewWrap}>
          <div style={{ width: currentDevice.width === 1440 ? '100%' : currentDevice.width, maxWidth: '100%', margin: '0 auto', height: '100%' }}>
            <TemplatePreview
              storeId={storeId}
              liveCode={draftCode}
              scale={1}
              highlightedSection={selectedSection}
              onSectionClick={setSelectedSection}
              style={{ width: '100%', height: '100%', maxWidth: 'none' }}
            />
          </div>
        </div>
      </div>

      {/* History Sidebar */}
      {historyOpen && (
        <>
          <div style={S.histOverlay} onClick={() => setHistoryOpen(false)} />
          <div style={S.histPanel}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottom: '1px solid #374151' }}>
              <h3 style={{ color: '#fff', fontSize: 14, fontWeight: 600, margin: 0 }}>Change History</h3>
              <button onClick={() => setHistoryOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af' }}><X size={16} /></button>
            </div>
            <div style={{ flex: 1, overflowY: 'auto', padding: 12 }}>
              {history.length === 0 && <p style={{ color: '#6b7280', fontSize: 12, textAlign: 'center', marginTop: 32 }}>No changes yet</p>}
              {history.map((h, i) => (
                <div key={h._id || i} style={S.histItem}>
                  <p style={{ margin: 0, fontSize: 12, color: '#d1d5db' }}>{h.summary || h.userMessage}</p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 }}>
                    <span style={{ fontSize: 10, color: '#6b7280' }}>{new Date(h.createdAt).toLocaleString()}</span>
                    <button onClick={() => revertChange(h._id)} style={S.restoreBtn}>Restore</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

// ── Styles ──
const S = {
  root: { display: 'flex', height: 'calc(100vh - 24px)', background: '#0a0a0f', fontFamily: 'Inter, system-ui, sans-serif', overflow: 'hidden' },
  // Left panel
  left: { width: '40%', minWidth: 340, display: 'flex', flexDirection: 'column', borderRight: '1px solid #1f2937', background: '#0f1117' },
  header: { padding: '16px 20px', borderBottom: '1px solid #1f2937', background: 'linear-gradient(135deg, rgba(139,92,246,0.08), rgba(168,85,247,0.04))' },
  iconWrap: { width: 36, height: 36, borderRadius: 10, background: 'rgba(139,92,246,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  title: { margin: 0, fontSize: 16, fontWeight: 700, color: '#f3f4f6' },
  subtitle: { margin: 0, fontSize: 11, color: '#9ca3af' },
  modelSelect: { padding: '4px 8px', borderRadius: '6px', border: '1px solid rgba(139,92,246,0.3)', background: 'rgba(17,24,39,0.8)', color: '#d1d5db', fontSize: '11px', outline: 'none', cursor: 'pointer' },
  // Section selector
  sectionBar: { padding: '10px 16px', borderBottom: '1px solid #1f2937' },
  sectionGrid: { display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 6 },
  sectionBtn: { display: 'flex', alignItems: 'center', gap: 4, padding: '4px 10px', borderRadius: 8, border: '1px solid #1f2937', background: '#111827', color: '#d1d5db', cursor: 'pointer', fontSize: 11, transition: 'all 0.15s' },
  sectionActive: { background: 'rgba(139,92,246,0.2)', borderColor: '#7c3aed', color: '#c4b5fd' },
  // Messages
  messages: { flex: 1, overflowY: 'auto', padding: '16px 16px 8px' },
  welcome: { padding: '40px 20px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center' },
  suggestGrid: { display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center' },
  suggestBtn: { padding: '6px 12px', borderRadius: 999, border: '1px solid #374151', background: '#111827', color: '#d1d5db', cursor: 'pointer', fontSize: 11, transition: 'border-color 0.15s' },
  bubble: { maxWidth: '85%', padding: '10px 14px', borderRadius: 14, display: 'flex', gap: 8, fontSize: 13, lineHeight: 1.5 },
  userBubble: { background: '#1f2937', color: '#f3f4f6', borderBottomRightRadius: 4 },
  aiBubble: { background: 'linear-gradient(135deg, rgba(139,92,246,0.15), rgba(109,40,217,0.1))', color: '#e5e7eb', border: '1px solid rgba(139,92,246,0.2)', borderBottomLeftRadius: 4 },
  errorBubble: { background: 'rgba(239,68,68,0.15)', color: '#fca5a5', border: '1px solid rgba(239,68,68,0.3)' },
  systemBubble: { background: 'rgba(59,130,246,0.1)', color: '#93c5fd', border: '1px solid rgba(59,130,246,0.2)', fontSize: 12 },
  undoBtn: { display: 'inline-flex', alignItems: 'center', gap: 3, padding: '2px 8px', borderRadius: 6, border: '1px solid #374151', background: 'rgba(255,255,255,0.05)', color: '#9ca3af', cursor: 'pointer', fontSize: 10 },
  retryBtn: { display: 'flex', alignItems: 'center', gap: 4, padding: '4px 10px', borderRadius: 6, border: '1px solid rgba(239,68,68,0.3)', background: 'rgba(239,68,68,0.1)', color: '#fca5a5', cursor: 'pointer', fontSize: 11, flexShrink: 0, marginLeft: 4 },
  // Input
  inputArea: { padding: '12px 16px 10px', borderTop: '1px solid #1f2937', background: '#0c0d12' },
  inputRow: { display: 'flex', gap: 8, alignItems: 'flex-end' },
  textarea: { flex: 1, padding: '10px 14px', borderRadius: 12, border: '1px solid #374151', background: '#111827', color: '#f3f4f6', fontSize: 13, fontFamily: 'Inter, system-ui, sans-serif', resize: 'none', outline: 'none', lineHeight: 1.5, maxHeight: 96, overflow: 'auto' },
  sendBtn: { width: 40, height: 40, borderRadius: 12, border: 'none', background: 'linear-gradient(135deg, #7c3aed, #6d28d9)', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  // Right panel
  right: { flex: 1, display: 'flex', flexDirection: 'column', background: '#111827' },
  toolbar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 16px', borderBottom: '1px solid #1f2937', background: '#0f1117', flexShrink: 0, flexWrap: 'wrap', gap: 8 },
  deviceBtn: { padding: '6px 10px', borderRadius: 8, border: '1px solid #1f2937', background: 'transparent', color: '#9ca3af', cursor: 'pointer', display: 'flex', alignItems: 'center' },
  deviceActive: { background: 'rgba(139,92,246,0.15)', borderColor: '#7c3aed', color: '#c4b5fd' },
  toolBtn: { display: 'flex', alignItems: 'center', gap: 5, padding: '6px 12px', borderRadius: 8, border: '1px solid #374151', background: '#1f2937', color: '#d1d5db', cursor: 'pointer', fontSize: 12 },
  publishBtn: { display: 'flex', alignItems: 'center', gap: 5, padding: '6px 16px', borderRadius: 8, border: 'none', background: 'linear-gradient(135deg, #059669, #047857)', color: '#fff', cursor: 'pointer', fontSize: 12, fontWeight: 600 },
  previewWrap: { flex: 1, overflow: 'auto', padding: 16, background: '#1a1a2e' },
  // History
  histOverlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 100 },
  histPanel: { position: 'fixed', top: 0, right: 0, bottom: 0, width: 340, background: '#111827', borderLeft: '1px solid #1f2937', zIndex: 101, display: 'flex', flexDirection: 'column' },
  histItem: { padding: 12, borderRadius: 10, border: '1px solid #1f2937', marginBottom: 8, background: '#0f1117' },
  restoreBtn: { padding: '3px 10px', borderRadius: 6, border: '1px solid #374151', background: 'rgba(139,92,246,0.1)', color: '#c4b5fd', cursor: 'pointer', fontSize: 10 },
};
