import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Sparkles, Send, Undo2, Monitor, Tablet, Smartphone, ExternalLink, Save, Rocket, History, X, ChevronRight, AlertCircle, RefreshCw, Home, Target, ShoppingBag, MessageSquare, HelpCircle, Mail, Footprints, Navigation, Loader2, FileText, ShoppingCart, Package, Download } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../../services/api';
import { getStorePages } from '../../../services/pageService';
import TemplatePreview from './shared/TemplatePreview';

/* ─────────────────────────── GLOBAL STYLES ─────────────────────────── */
const GLOBAL_STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:wght@300;400;500;600&display=swap');

  .acp-root * { box-sizing: border-box; }
  .acp-root { font-family: 'DM Sans', sans-serif; }

  /* Scrollbar */
  .acp-scroll::-webkit-scrollbar { width: 4px; }
  .acp-scroll::-webkit-scrollbar-track { background: transparent; }
  .acp-scroll::-webkit-scrollbar-thumb { background: rgba(124,58,237,0.35); border-radius: 4px; }
  .acp-scroll::-webkit-scrollbar-thumb:hover { background: rgba(124,58,237,0.6); }

  /* Animations */
  @keyframes acp-spin { to { transform: rotate(360deg); } }
  @keyframes acp-pulse-orb {
    0%, 100% { opacity: 0.5; transform: scale(1); }
    50% { opacity: 0.8; transform: scale(1.15); }
  }
  @keyframes acp-msg-in {
    from { opacity: 0; transform: translateY(10px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes acp-shimmer {
    0%   { background-position: -200% center; }
    100% { background-position: 200% center; }
  }
  @keyframes acp-border-glow {
    0%, 100% { opacity: 0.6; }
    50%       { opacity: 1; }
  }
  @keyframes acp-thinking-dot {
    0%, 80%, 100% { transform: scale(0.6); opacity: 0.3; }
    40% { transform: scale(1); opacity: 1; }
  }
  @keyframes acp-float {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-6px); }
  }
  @keyframes acp-gradient-shift {
    0% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
  }

  /* Message animation */
  .acp-msg { animation: acp-msg-in 0.28s cubic-bezier(0.34,1.56,0.64,1) both; }

  /* AI bubble shimmer border */
  .acp-ai-bubble::before {
    content: '';
    position: absolute;
    inset: -1px;
    border-radius: 15px;
    padding: 1px;
    background: linear-gradient(135deg, rgba(124,58,237,0.6), rgba(34,211,238,0.3), rgba(124,58,237,0.2));
    background-size: 200% 200%;
    animation: acp-gradient-shift 4s ease infinite;
    -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    -webkit-mask-composite: xor;
    mask-composite: exclude;
    pointer-events: none;
  }

  /* Thinking dots */
  .acp-dot { display: inline-block; width: 6px; height: 6px; border-radius: 50%; background: #7c3aed; animation: acp-thinking-dot 1.4s ease-in-out infinite; }
  .acp-dot:nth-child(2) { animation-delay: 0.2s; }
  .acp-dot:nth-child(3) { animation-delay: 0.4s; }

  /* Section btn hover */
  .acp-sec-btn:hover { background: rgba(124,58,237,0.15) !important; border-color: rgba(124,58,237,0.4) !important; color: #c4b5fd !important; }

  /* Suggest btn hover */
  .acp-suggest:hover { border-color: rgba(34,211,238,0.5) !important; color: #67e8f9 !important; background: rgba(34,211,238,0.06) !important; }

  /* Tool btn hover */
  .acp-tool-btn:hover { background: rgba(124,58,237,0.15) !important; border-color: rgba(124,58,237,0.4) !important; color: #c4b5fd !important; }

  /* Textarea focus */
  .acp-textarea:focus { border-color: rgba(34,211,238,0.5) !important; box-shadow: 0 0 0 3px rgba(34,211,238,0.08), inset 0 0 20px rgba(34,211,238,0.03) !important; outline: none; }

  /* History item hover */
  .acp-hist-item:hover { border-color: rgba(124,58,237,0.35) !important; background: rgba(124,58,237,0.06) !important; }

  /* Send btn hover */
  .acp-send-btn:hover:not(:disabled) { transform: scale(1.06); box-shadow: 0 0 20px rgba(124,58,237,0.5); }
  .acp-send-btn { transition: transform 0.15s, box-shadow 0.15s; }

  /* Orb background */
  .acp-orb { position: absolute; border-radius: 50%; pointer-events: none; filter: blur(60px); animation: acp-pulse-orb 6s ease-in-out infinite; }

  /* Noise overlay */
  .acp-noise::after {
    content: '';
    position: absolute;
    inset: 0;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.035'/%3E%3C/svg%3E");
    pointer-events: none;
    opacity: 0.6;
  }

  /* Publish btn pulse */
  .acp-publish-btn:not(:disabled):hover { box-shadow: 0 0 24px rgba(16,185,129,0.45); transform: translateY(-1px); }
  .acp-publish-btn { transition: box-shadow 0.2s, transform 0.2s; }

  /* Device btn hover */
  .acp-device-btn:hover { background: rgba(124,58,237,0.1) !important; color: #a78bfa !important; }

  /* Select styling */
  .acp-model-select option { background: #0c0d14; color: #d1d5db; }
`;

/* ─────────────────────────── CONSTANTS ─────────────────────────── */
const SECTIONS = [
  { id: null,            label: 'Entire Page',   emoji: '🏠' },
  { id: 'hero',          label: 'Hero',           emoji: '🎯' },
  { id: 'products',      label: 'Products',       emoji: '🛍️' },
  { id: 'testimonials',  label: 'Reviews',        emoji: '💬' },
  { id: 'faq',           label: 'FAQ',            emoji: '❓' },
  { id: 'newsletter',    label: 'Newsletter',     emoji: '📧' },
  { id: 'footer',        label: 'Footer',         emoji: '👣' },
  { id: 'navbar',        label: 'Navbar',         emoji: '🧭' },
];

const SUGGESTIONS = [
  "Dark blue gradient header",
  "Larger green Buy Now buttons",
  "Add 3 testimonial cards",
  "Elegant serif typography",
  "Announcement banner at top",
  "Rounded product card corners",
];

const DEVICES = [
  { id: 'desktop', icon: Monitor,    width: 1440 },
  { id: 'tablet',  icon: Tablet,     width: 768  },
  { id: 'mobile',  icon: Smartphone, width: 375  },
];


/* ─────────────────────────── COMPONENT ─────────────────────────── */
export default function AICustomizePlugin({ store }) {
  const [messages,       setMessages]       = useState([]);
  const [input,          setInput]          = useState('');
  const [loading,        setLoading]        = useState(false);
  const [selectedSection,setSelectedSection]= useState(null);
  const [draftCode,      setDraftCode]      = useState(null);
  const [device,         setDevice]         = useState('desktop');
  const [rateLimit,      setRateLimit]      = useState({ used: 0, limit: 20 });
  const [historyOpen,    setHistoryOpen]    = useState(false);
  const [history,        setHistory]        = useState([]);
  const [changeStack,    setChangeStack]    = useState([]);
  const [error,          setError]          = useState(null);
  const [saving,         setSaving]         = useState(false);
  const [publishing,     setPublishing]     = useState(false);

  // Page customization state
  const [currentPage,    setCurrentPage]    = useState('home');
  const [pageSlug,       setPageSlug]       = useState(null);
  const [customPages,    setCustomPages]    = useState([]);

  const messagesEndRef = useRef(null);
  const textareaRef    = useRef(null);
  const storeId        = store?._id;

  useEffect(() => {
    if (!storeId) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await api.get(`/api/template-code/${storeId}`);
        if (!cancelled && res.data?.success)
          setDraftCode(res.data.data?.draftCode || res.data.data?.publishedCode || '');
      } catch {}
      try {
        const pages = await getStorePages(storeId);
        if (!cancelled) setCustomPages(pages || []);
      } catch {}
    })();
    return () => { cancelled = true; };
  }, [storeId]);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const loadHistory = useCallback(async () => {
    if (!storeId) return;
    try {
      const res = await api.get(`/api/plugins/ai-customize/${storeId}/history`);
      if (res.data?.success) {
        setHistory(res.data.data || []);
        if (res.data.rateLimit) setRateLimit(res.data.rateLimit);
      }
    } catch {}
  }, [storeId]);

  useEffect(() => { loadHistory(); }, [loadHistory]);

  const sendMessage = async (text) => {
    const msg = (text || input).trim();
    if (!msg || loading || !storeId) return;
    setMessages(prev => [...prev, { role: 'user', content: msg, ts: Date.now() }]);
    setInput('');
    setLoading(true);
    setError(null);
    try {
      const convHistory = messages.slice(-10).map(m => ({ role: m.role, content: m.content }));
      const res = await api.post(`/api/plugins/ai-customize/${storeId}/chat`, {
        message: msg,
        sectionId: selectedSection,
        conversationHistory: convHistory,
        currentPage,
        pageSlug
      }, { timeout: 180000 });
      if (res.data?.success) {
        if (draftCode) setChangeStack(prev => [...prev.slice(-19), draftCode]);
        setDraftCode(res.data.modifiedCode);
        if (res.data.rateLimit) setRateLimit(res.data.rateLimit);
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: res.data.summary || 'Changes applied successfully. Preview them on the right — publish when ready.',
          ts: Date.now(), canUndo: true, canPublish: true
        }]);
      } else throw new Error(res.data?.error || 'Request failed');
    } catch (err) {
      const errMsg = err.response?.data?.error || err.message || 'Something went wrong';
      setError(errMsg);
      setMessages(prev => [...prev, { 
        role: 'error', 
        content: errMsg, 
        isRateLimit: err.response?.status === 429,
        isEmpire: err.response?.data?.isEmpire,
        ts: Date.now() 
      }]);
    } finally { setLoading(false); }
  };

  const undoLast = () => {
    if (!changeStack.length) return;
    setDraftCode(changeStack[changeStack.length - 1]);
    setChangeStack(s => s.slice(0, -1));
    setMessages(m => [...m, { role: 'system', content: '↩ Change reverted', ts: Date.now() }]);
  };

  const saveDraft = async () => {
    if (!draftCode || !storeId) return;
    setSaving(true);
    try { await api.put(`/api/template-code/${storeId}/draft`, { code: draftCode }); } catch {}
    setSaving(false);
  };

  const publish = async () => {
    if (!storeId) return;
    setPublishing(true);
    try {
      if (draftCode) await api.put(`/api/template-code/${storeId}/draft`, { code: draftCode });
      await api.post(`/api/template-code/${storeId}/publish`);
      setMessages(m => [...m, { role: 'system', content: '🚀 Changes are now live!', ts: Date.now() }]);
      toast.success('Published! Your store is live.');
    } catch { toast.error('Failed to publish'); }
    setPublishing(false);
  };

  const revertChange = async (changeId) => {
    try {
      const res = await api.post(`/api/plugins/ai-customize/${storeId}/revert/${changeId}`);
      if (res.data?.success) {
        setDraftCode(res.data.restoredCode);
        setMessages(m => [...m, { role: 'system', content: '↩ Reverted to this version', ts: Date.now() }]);
        setHistoryOpen(false);
      }
    } catch {}
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const currentDevice = DEVICES.find(d => d.id === device) || DEVICES[0];
  const storeUrl  = store?.slug ? `/${store.slug}` : '#';
  const remaining = Math.max(0, rateLimit.limit - rateLimit.used);
  const pctUsed   = rateLimit.limit > 0 ? rateLimit.used / rateLimit.limit : 0;

  if (!store) {
    return (
      <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100%', background:'#040407', color:'#4b5563', fontFamily:"'DM Sans', sans-serif" }}>
        <div style={{ textAlign:'center' }}>
          <Sparkles size={32} color="#374151" style={{ marginBottom:12 }} />
          <p style={{ fontSize:14 }}>Select a store to begin</p>
        </div>
      </div>
    );
  }

  /* ─── RENDER ─── */
  return (
    <div className="acp-root" style={S.root}>
      <style>{GLOBAL_STYLES}</style>

      {/* ══════════════════ LEFT PANEL ══════════════════ */}
      <div style={S.left}>

        {/* Ambient orbs */}
        <div className="acp-orb" style={{ width:220, height:220, background:'rgba(124,58,237,0.12)', top:-60, left:-60, animationDelay:'0s' }} />
        <div className="acp-orb" style={{ width:160, height:160, background:'rgba(34,211,238,0.07)', bottom:120, right:-40, animationDelay:'3s' }} />

        {/* ── HEADER ── */}
        <div style={S.header} className="acp-noise">
          <div style={{ position:'relative', zIndex:1, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
            <div style={{ display:'flex', alignItems:'center', gap:12 }}>
              {/* Animated icon */}
              <div style={S.iconWrap}>
                <div style={S.iconGlow} />
                <Sparkles size={16} color="#fff" style={{ position:'relative', zIndex:1 }} />
              </div>
              <div>
                <h2 style={S.title}>AI Customize</h2>
                <p style={S.subtitle}>{store.storeName}</p>
              </div>
            </div>
          </div>
        </div>

        {/* ── PAGE SELECTOR ── */}
        <div style={{ padding: '10px 14px', borderBottom: '1px solid rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.015)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
            <span style={{ fontSize: 11, fontWeight: 600, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Target Page
            </span>
            <span style={{ fontSize: 10, color: '#a78bfa', fontWeight: 500 }}>
              {currentPage === 'home' ? 'Homepage' : currentPage === 'cart' ? 'Cart Page' : currentPage === 'orders' ? 'Orders Page' : currentPage === 'downloads' ? 'Downloads Page' : `Custom Page: ${pageSlug}`}
            </span>
          </div>
          <select
            value={currentPage === 'custom_page' ? `custom:${pageSlug}` : currentPage}
            onChange={(e) => {
              const val = e.target.value;
              if (val.startsWith('custom:')) {
                setCurrentPage('custom_page');
                setPageSlug(val.replace('custom:', ''));
              } else {
                setCurrentPage(val);
                setPageSlug(null);
              }
            }}
            className="acp-model-select"
            style={{
              width: '100%',
              padding: '7px 10px',
              background: 'rgba(15, 17, 26, 0.85)',
              border: '1px solid rgba(124, 58, 237, 0.35)',
              borderRadius: 8,
              color: '#e2e8f0',
              fontSize: 12,
              fontWeight: 500,
              outline: 'none',
              cursor: 'pointer'
            }}
          >
            <option value="home">🏠 Store Homepage</option>
            <option value="cart">🛒 Cart Page</option>
            <option value="orders">📦 My Orders Page</option>
            <option value="downloads">⬇️ Downloads Page</option>
            {customPages.length > 0 && (
              <optgroup label="Custom Pages">
                {customPages.map(p => (
                  <option key={p._id} value={`custom:${p.slug}`}>
                    📄 {p.title} ({p.slug})
                  </option>
                ))}
              </optgroup>
            )}
          </select>
        </div>

        {/* ── SECTION SELECTOR ── */}
        <div style={S.sectionBar}>
          <span style={S.sectionLabel}>Target Section</span>
          <div style={S.sectionGrid}>
            {SECTIONS.map(s => (
              <button
                key={s.id ?? 'all'}
                onClick={() => setSelectedSection(s.id)}
                className="acp-sec-btn"
                style={{ ...S.sectionBtn, ...(selectedSection === s.id ? S.sectionActive : {}) }}
              >
                <span style={{ fontSize:13 }}>{s.emoji}</span>
                <span>{s.label}</span>
                {selectedSection === s.id && <div style={S.sectionDot} />}
              </button>
            ))}
          </div>
        </div>

        {/* ── MESSAGES ── */}
        <div className="acp-scroll" style={S.messages}>

          {/* Welcome state */}
          {messages.length === 0 && !loading && (
            <div style={S.welcome}>
              <div style={S.welcomeIcon}>
                <div style={{ animation:'acp-float 3s ease-in-out infinite' }}>
                  <Sparkles size={28} color="#a78bfa" />
                </div>
              </div>
              <p style={S.welcomeText}>
                Describe any change to <b>B.O.I.R.S AI</b>, your customizer buddy.<br />
                <span style={{ color:'#4b5563', fontSize:12 }}>BOIRS will modify the live template code in real time.</span>
              </p>
              <div style={S.suggestGrid}>
                {SUGGESTIONS.map((s, i) => (
                  <button key={i} onClick={() => setInput(s)} className="acp-suggest" style={S.suggestBtn}>
                    <ChevronRight size={10} style={{ opacity:0.5 }} />
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Message list */}
          {messages.map((m, i) => (
            <div key={i} className="acp-msg" style={{ display:'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start', marginBottom:12 }}>

              {/* AI avatar */}
              {(m.role === 'assistant' || m.role === 'system' || m.role === 'error') && (
                <div style={S.avatar}>
                  {m.role === 'assistant' && <Sparkles size={10} color="#a78bfa" />}
                  {m.role === 'system'    && <span style={{ fontSize:9 }}>✦</span>}
                  {m.role === 'error'     && <AlertCircle size={10} color="#f87171" />}
                </div>
              )}

              <div style={{
                ...S.bubble,
                ...(m.role === 'user'      ? S.userBubble      :
                    m.role === 'error'     ? S.errorBubble     :
                    m.role === 'system'    ? S.systemBubble    : S.aiBubble),
                position:'relative'
              }}
                className={m.role === 'assistant' ? 'acp-ai-bubble' : ''}
              >
                <p style={{ margin:0, fontSize:13.5, lineHeight:1.65 }}>{m.content}</p>
                
                {m.isRateLimit && !m.isEmpire && (
                  <button 
                    onClick={() => window.location.href='/dashboard/billing'} 
                    style={{ marginTop: 10, padding: '6px 12px', background: 'linear-gradient(135deg, #7c3aed, #4f46e5)', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 12, fontWeight: 'bold', width: '100%' }}
                  >
                    Upgrade to Empire Plan (₹1,499)
                  </button>
                )}

                {/* Actions row */}
                <div style={{ display:'flex', alignItems:'center', gap:6, marginTop:8, flexWrap:'wrap' }}>
                  <span style={{ fontSize:10, color:'rgba(255,255,255,0.2)' }}>
                    {new Date(m.ts).toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' })}
                  </span>
                  {m.canUndo && (
                    <button onClick={undoLast} style={S.undoBtn}>
                      <Undo2 size={9} /> Undo
                    </button>
                  )}
                  {m.canPublish && (
                    <button onClick={publish} disabled={publishing} style={S.publishInlineBtn}>
                      {publishing ? <Loader2 size={9} style={{ animation:'acp-spin 1s linear infinite' }} /> : <Rocket size={9} />}
                      {publishing ? 'Publishing…' : 'Publish now'}
                    </button>
                  )}
                  {m.role === 'error' && (
                    <button onClick={() => sendMessage(messages.filter(x=>x.role==='user').pop()?.content)} style={S.retryBtn}>
                      <RefreshCw size={10} /> Retry
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}

          {/* Thinking indicator */}
          {loading && (
            <div className="acp-msg" style={{ display:'flex', alignItems:'center', gap:10, marginBottom:12 }}>
              <div style={S.avatar}><Sparkles size={10} color="#a78bfa" /></div>
              <div style={{ ...S.bubble, ...S.aiBubble, display:'flex', alignItems:'center', gap:10, position:'relative' }} className="acp-ai-bubble">
                <div style={{ display:'flex', gap:5 }}>
                  <span className="acp-dot" />
                  <span className="acp-dot" />
                  <span className="acp-dot" />
                </div>
                <span style={{ fontSize:12, color:'#7c6fad' }}>Analyzing & generating…</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* ── INPUT AREA ── */}
        <div style={S.inputArea}>
          {/* Usage bar */}
          <div style={S.usageBar}>
            <div style={{ ...S.usageFill, width: `${pctUsed * 100}%`, background: pctUsed > 0.8 ? '#ef4444' : 'linear-gradient(90deg,#7c3aed,#22d3ee)' }} />
          </div>

          <div style={S.inputRow}>
            <textarea
              ref={textareaRef}
              value={input}
              onChange={e => setInput(e.target.value.slice(0, 500))}
              onKeyDown={handleKeyDown}
              placeholder="Describe a change to BOIRS for your store…"
              rows={1}
              disabled={loading}
              className="acp-textarea acp-scroll"
              style={S.textarea}
              onInput={e => { e.target.style.height = 'auto'; e.target.style.height = Math.min(e.target.scrollHeight, 100) + 'px'; }}
            />
            <button
              onClick={() => sendMessage()}
              disabled={!input.trim() || loading}
              className="acp-send-btn"
              style={{ ...S.sendBtn, opacity: !input.trim() || loading ? 0.35 : 1 }}
            >
              <Send size={15} />
            </button>
          </div>

          <div style={{ display:'flex', justifyContent:'space-between', alignItems: 'center', paddingTop:6 }}>
            <span style={{ fontSize:10, color:'rgba(255,255,255,0.18)' }}>AI can make mistakes — always preview first.</span>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <span style={{ fontSize:10, color: remaining < 5 ? '#ef4444' : 'rgba(255,255,255,0.25)' }}>
                {remaining} / {rateLimit.limit} remaining
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ══════════════════ RIGHT PANEL ══════════════════ */}
      <div style={S.right}>

        {/* Toolbar */}
        <div style={S.toolbar}>
          {/* Device switcher */}
          <div style={{ display:'flex', gap:2, background:'rgba(255,255,255,0.04)', borderRadius:10, padding:3 }}>
            {DEVICES.map(d => (
              <button key={d.id} onClick={() => setDevice(d.id)} className="acp-device-btn" style={{ ...S.deviceBtn, ...(device === d.id ? S.deviceActive : {}) }}>
                <d.icon size={13} />
              </button>
            ))}
          </div>

          {/* Actions */}
          <div style={{ display:'flex', gap:6, alignItems:'center', flexWrap:'wrap' }}>
            <button onClick={() => window.open(storeUrl, '_blank')} className="acp-tool-btn" style={S.toolBtn}>
              <ExternalLink size={12} /> Live Store
            </button>
            <button onClick={saveDraft} disabled={saving} className="acp-tool-btn" style={S.toolBtn}>
              <Save size={12} /> {saving ? 'Saving…' : 'Save Draft'}
            </button>
            <button onClick={() => { setHistoryOpen(true); loadHistory(); }} className="acp-tool-btn" style={{ ...S.toolBtn, gap:0, padding:'6px 10px' }}>
              <History size={13} />
            </button>
            <div style={S.divider} />
            <button onClick={publish} disabled={publishing} className="acp-publish-btn" style={S.publishBtn}>
              {publishing
                ? <><Loader2 size={13} style={{ animation:'acp-spin 1s linear infinite' }} /> Publishing…</>
                : <><Rocket size={13} /> Publish</>
              }
            </button>
          </div>
        </div>

        {/* Preview canvas */}
        <div style={S.previewWrap}>
          <div style={S.previewChrome}>
            {/* Browser chrome bar */}
            <div style={S.chromebar}>
              <div style={{ display:'flex', gap:5 }}>
                {['#ef4444','#f59e0b','#10b981'].map((c,i) => (
                  <div key={i} style={{ width:9, height:9, borderRadius:'50%', background:c, opacity:0.7 }} />
                ))}
              </div>
              <div style={S.chromeUrl}>
                <span style={{ opacity:0.4, fontSize:11 }}>{store?.slug || 'your-store'}.revonex.com</span>
              </div>
            </div>

            {/* Preview iframe area */}
            <div style={{ flex:1, overflow:'auto', padding:1 }}>
              <div style={{ width: currentDevice.width !== 1440 ? currentDevice.width : '100%', maxWidth:'100%', margin:'0 auto', height:'100%' }}>
                <TemplatePreview
                  storeId={storeId}
                  liveCode={draftCode}
                  page={currentPage}
                  pageSlug={pageSlug}
                  scale={1}
                  highlightedSection={selectedSection}
                  onSectionClick={setSelectedSection}
                  style={{ width:'100%', height:'100%', maxWidth:'none' }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ══════════════════ HISTORY SIDEBAR ══════════════════ */}
      {historyOpen && (
        <>
          <div style={S.histOverlay} onClick={() => setHistoryOpen(false)} />
          <div style={S.histPanel}>
            {/* Ambient orb */}
            <div className="acp-orb" style={{ width:180, height:180, background:'rgba(124,58,237,0.1)', top:-40, right:-60, animationDelay:'1s' }} />

            <div style={S.histHeader}>
              <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                <History size={14} color="#a78bfa" />
                <h3 style={S.histTitle}>Change History</h3>
              </div>
              <button onClick={() => setHistoryOpen(false)} style={S.closeBtn}><X size={15} /></button>
            </div>

            <div className="acp-scroll" style={{ flex:1, overflowY:'auto', padding:'8px 12px 16px' }}>
              {history.length === 0 && (
                <div style={{ textAlign:'center', padding:'40px 0', color:'#374151' }}>
                  <History size={28} style={{ margin:'0 auto 10px', display:'block', opacity:0.3 }} />
                  <p style={{ fontSize:12 }}>No history yet</p>
                </div>
              )}
              {history.map((h, i) => (
                <div key={h._id || i} className="acp-hist-item" style={S.histItem}>
                  <div style={{ display:'flex', gap:8, alignItems:'flex-start' }}>
                    <div style={{ width:6, height:6, borderRadius:'50%', background:'#7c3aed', marginTop:5, flexShrink:0 }} />
                    <p style={{ margin:0, fontSize:12.5, color:'#c9cad8', lineHeight:1.5 }}>{h.summary || h.userMessage}</p>
                  </div>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginTop:8, paddingLeft:14 }}>
                    <span style={{ fontSize:10, color:'#374151' }}>{new Date(h.createdAt).toLocaleString()}</span>
                    <button onClick={() => revertChange(h._id)} style={S.restoreBtn}>
                      <Undo2 size={9} /> Restore
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

/* ══════════════════════════ STYLES ══════════════════════════ */
const S = {
  /* Root */
  root: {
    display:'flex', height:'calc(100vh - 24px)',
    background:'#040407', overflow:'hidden',
    fontFamily:"'DM Sans', sans-serif",
  },

  /* ── Left panel ── */
  left: {
    width:'38%', minWidth:340,
    display:'flex', flexDirection:'column',
    background:'#070810',
    borderRight:'1px solid rgba(255,255,255,0.05)',
    position:'relative', overflow:'hidden',
  },

  header: {
    padding:'18px 20px 16px',
    borderBottom:'1px solid rgba(255,255,255,0.05)',
    background:'linear-gradient(160deg, rgba(124,58,237,0.12) 0%, rgba(7,8,16,0) 60%)',
    position:'relative', flexShrink:0,
  },
  iconWrap: {
    width:38, height:38, borderRadius:12,
    background:'linear-gradient(135deg, #7c3aed, #4f46e5)',
    display:'flex', alignItems:'center', justifyContent:'center',
    position:'relative', overflow:'hidden', flexShrink:0,
    boxShadow:'0 0 20px rgba(124,58,237,0.45)',
  },
  iconGlow: {
    position:'absolute', inset:0,
    background:'linear-gradient(135deg, rgba(255,255,255,0.2), transparent)',
  },
  title: {
    margin:0, fontSize:15,
    fontWeight:700, color:'#f1f1f8',
    fontFamily:"'Syne', sans-serif",
    letterSpacing:'-0.02em',
  },
  subtitle: {
    margin:0, fontSize:11, color:'rgba(255,255,255,0.35)',
    marginTop:1,
  },
  modelSelect: {
    padding:'5px 10px', borderRadius:8,
    border:'1px solid rgba(255,255,255,0.08)',
    background:'rgba(255,255,255,0.04)',
    color:'#9ca3af', fontSize:11,
    outline:'none', cursor:'pointer',
    fontFamily:"'DM Sans', sans-serif",
    transition:'border-color 0.2s',
  },

  /* Section selector */
  sectionBar: {
    padding:'10px 16px 12px',
    borderBottom:'1px solid rgba(255,255,255,0.05)',
    flexShrink:0,
  },
  sectionLabel: {
    fontSize:10, color:'rgba(255,255,255,0.25)',
    textTransform:'uppercase', letterSpacing:'0.1em',
    fontWeight:600, fontFamily:"'Syne', sans-serif",
    display:'block', marginBottom:8,
  },
  sectionGrid: { display:'flex', flexWrap:'wrap', gap:4 },
  sectionBtn: {
    display:'flex', alignItems:'center', gap:5,
    padding:'5px 10px', borderRadius:8,
    border:'1px solid rgba(255,255,255,0.07)',
    background:'rgba(255,255,255,0.03)',
    color:'rgba(255,255,255,0.5)',
    cursor:'pointer', fontSize:11.5,
    transition:'all 0.15s',
    fontFamily:"'DM Sans', sans-serif",
    position:'relative',
  },
  sectionActive: {
    background:'rgba(124,58,237,0.2)',
    borderColor:'rgba(124,58,237,0.6)',
    color:'#c4b5fd',
    boxShadow:'0 0 12px rgba(124,58,237,0.2)',
  },
  sectionDot: {
    position:'absolute', top:3, right:3,
    width:4, height:4, borderRadius:'50%',
    background:'#a78bfa',
  },

  /* Messages */
  messages: {
    flex:1, overflowY:'auto',
    padding:'16px 16px 8px',
    display:'flex', flexDirection:'column',
  },
  welcome: {
    flex:1, display:'flex', flexDirection:'column',
    alignItems:'center', justifyContent:'center',
    padding:'24px 16px',
  },
  welcomeIcon: {
    width:60, height:60, borderRadius:20,
    background:'linear-gradient(135deg, rgba(124,58,237,0.2), rgba(34,211,238,0.1))',
    border:'1px solid rgba(124,58,237,0.25)',
    display:'flex', alignItems:'center', justifyContent:'center',
    marginBottom:16, boxShadow:'0 0 30px rgba(124,58,237,0.15)',
  },
  welcomeText: {
    color:'rgba(255,255,255,0.55)', fontSize:13.5,
    textAlign:'center', lineHeight:1.7,
    marginBottom:20,
  },
  suggestGrid: { display:'flex', flexWrap:'wrap', gap:6, justifyContent:'center' },
  suggestBtn: {
    display:'flex', alignItems:'center', gap:5,
    padding:'6px 12px', borderRadius:999,
    border:'1px solid rgba(255,255,255,0.08)',
    background:'rgba(255,255,255,0.03)',
    color:'rgba(255,255,255,0.45)',
    cursor:'pointer', fontSize:11.5,
    transition:'all 0.18s',
    fontFamily:"'DM Sans', sans-serif",
  },

  /* Bubbles */
  avatar: {
    width:24, height:24, borderRadius:8, flexShrink:0,
    background:'linear-gradient(135deg, rgba(124,58,237,0.3), rgba(34,211,238,0.15))',
    border:'1px solid rgba(124,58,237,0.3)',
    display:'flex', alignItems:'center', justifyContent:'center',
    marginTop:2,
  },
  bubble: {
    maxWidth:'82%', padding:'11px 15px',
    borderRadius:14, fontSize:13.5,
    lineHeight:1.6,
  },
  userBubble: {
    background:'rgba(255,255,255,0.06)',
    border:'1px solid rgba(255,255,255,0.09)',
    color:'#e8e9f3',
    borderBottomRightRadius:4,
    marginLeft:'auto',
  },
  aiBubble: {
    background:'linear-gradient(145deg, rgba(124,58,237,0.12) 0%, rgba(14,16,30,0.8) 100%)',
    color:'#dde0f0',
    borderBottomLeftRadius:4,
    marginLeft:8,
  },
  errorBubble: {
    background:'rgba(239,68,68,0.1)',
    border:'1px solid rgba(239,68,68,0.25)',
    color:'#fca5a5',
    borderBottomLeftRadius:4,
    marginLeft:8,
  },
  systemBubble: {
    background:'rgba(34,211,238,0.06)',
    border:'1px solid rgba(34,211,238,0.15)',
    color:'rgba(103,232,249,0.8)',
    fontSize:12, padding:'7px 12px',
    borderRadius:8, marginLeft:8,
  },
  undoBtn: {
    display:'inline-flex', alignItems:'center', gap:4,
    padding:'3px 9px', borderRadius:6,
    border:'1px solid rgba(255,255,255,0.1)',
    background:'rgba(255,255,255,0.04)',
    color:'rgba(255,255,255,0.4)',
    cursor:'pointer', fontSize:10.5,
    fontFamily:"'DM Sans', sans-serif",
  },
  publishInlineBtn: {
    display:'inline-flex', alignItems:'center', gap:4,
    padding:'3px 9px', borderRadius:6,
    border:'1px solid rgba(16,185,129,0.35)',
    background:'rgba(16,185,129,0.1)',
    color:'#6ee7b7', cursor:'pointer', fontSize:10.5,
    fontFamily:"'DM Sans', sans-serif",
  },
  retryBtn: {
    display:'inline-flex', alignItems:'center', gap:4,
    padding:'3px 9px', borderRadius:6,
    border:'1px solid rgba(239,68,68,0.3)',
    background:'rgba(239,68,68,0.08)',
    color:'#fca5a5', cursor:'pointer', fontSize:10.5,
    fontFamily:"'DM Sans', sans-serif",
  },

  /* Input */
  inputArea: {
    padding:'10px 16px 12px',
    borderTop:'1px solid rgba(255,255,255,0.05)',
    background:'rgba(4,4,7,0.8)',
    flexShrink:0,
  },
  usageBar: {
    height:2, background:'rgba(255,255,255,0.05)',
    borderRadius:1, marginBottom:10, overflow:'hidden',
  },
  usageFill: {
    height:'100%', borderRadius:1,
    transition:'width 0.4s ease',
  },
  inputRow: { display:'flex', gap:8, alignItems:'flex-end' },
  textarea: {
    flex:1, padding:'11px 14px',
    borderRadius:12,
    border:'1px solid rgba(255,255,255,0.09)',
    background:'rgba(255,255,255,0.04)',
    color:'#f1f1f8', fontSize:13.5,
    fontFamily:"'DM Sans', sans-serif",
    resize:'none', lineHeight:1.55,
    maxHeight:100, overflow:'auto',
    transition:'border-color 0.2s, box-shadow 0.2s',
  },
  sendBtn: {
    width:42, height:42, borderRadius:13, border:'none',
    background:'linear-gradient(135deg, #7c3aed, #4f46e5)',
    color:'#fff', cursor:'pointer',
    display:'flex', alignItems:'center', justifyContent:'center',
    flexShrink:0,
    boxShadow:'0 4px 15px rgba(124,58,237,0.3)',
  },

  /* ── Right panel ── */
  right: {
    flex:1, display:'flex', flexDirection:'column',
    background:'#06070f',
    minWidth:0,
  },
  toolbar: {
    display:'flex', justifyContent:'space-between', alignItems:'center',
    padding:'10px 16px',
    borderBottom:'1px solid rgba(255,255,255,0.05)',
    background:'rgba(7,8,16,0.9)',
    flexShrink:0, flexWrap:'wrap', gap:8,
  },
  deviceBtn: {
    padding:'6px 10px', borderRadius:8,
    border:'1px solid transparent',
    background:'transparent',
    color:'rgba(255,255,255,0.35)',
    cursor:'pointer', display:'flex', alignItems:'center',
    transition:'all 0.15s',
  },
  deviceActive: {
    background:'rgba(124,58,237,0.2)',
    border:'1px solid rgba(124,58,237,0.45)',
    color:'#c4b5fd',
  },
  toolBtn: {
    display:'flex', alignItems:'center', gap:5,
    padding:'6px 12px', borderRadius:8,
    border:'1px solid rgba(255,255,255,0.08)',
    background:'rgba(255,255,255,0.04)',
    color:'rgba(255,255,255,0.5)',
    cursor:'pointer', fontSize:12,
    transition:'all 0.15s',
    fontFamily:"'DM Sans', sans-serif",
  },
  divider: {
    width:1, height:20,
    background:'rgba(255,255,255,0.08)',
    marginLeft:2,
  },
  publishBtn: {
    display:'flex', alignItems:'center', gap:6,
    padding:'7px 18px', borderRadius:9, border:'none',
    background:'linear-gradient(135deg, #059669, #047857)',
    color:'#fff', cursor:'pointer', fontSize:12.5,
    fontWeight:600, letterSpacing:'-0.01em',
    fontFamily:"'Syne', sans-serif",
  },
  previewWrap: {
    flex:1, overflow:'hidden',
    padding:'16px', background:'#0b0c18',
    display:'flex',
  },
  previewChrome: {
    flex:1, borderRadius:14,
    border:'1px solid rgba(255,255,255,0.07)',
    overflow:'hidden',
    display:'flex', flexDirection:'column',
    background:'#fff',
    boxShadow:'0 24px 80px rgba(0,0,0,0.5)',
  },
  chromebar: {
    height:36, background:'#1a1b26',
    borderBottom:'1px solid rgba(255,255,255,0.06)',
    display:'flex', alignItems:'center',
    padding:'0 12px', gap:12, flexShrink:0,
  },
  chromeUrl: {
    flex:1, height:20,
    background:'rgba(255,255,255,0.05)',
    borderRadius:4, display:'flex',
    alignItems:'center', paddingLeft:10,
  },

  /* ── History ── */
  histOverlay: {
    position:'fixed', inset:0,
    background:'rgba(0,0,0,0.65)',
    backdropFilter:'blur(4px)',
    zIndex:100,
  },
  histPanel: {
    position:'fixed', top:0, right:0, bottom:0, width:340,
    background:'#080910',
    borderLeft:'1px solid rgba(255,255,255,0.06)',
    zIndex:101, display:'flex', flexDirection:'column',
    overflow:'hidden',
  },
  histHeader: {
    display:'flex', justifyContent:'space-between', alignItems:'center',
    padding:'16px', borderBottom:'1px solid rgba(255,255,255,0.05)',
    flexShrink:0, position:'relative', zIndex:1,
  },
  histTitle: {
    color:'#f1f1f8', fontSize:13.5,
    fontWeight:700, margin:0,
    fontFamily:"'Syne', sans-serif",
  },
  closeBtn: {
    width:28, height:28, borderRadius:8,
    border:'1px solid rgba(255,255,255,0.08)',
    background:'rgba(255,255,255,0.04)',
    color:'rgba(255,255,255,0.4)',
    cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center',
  },
  histItem: {
    padding:'12px 14px', borderRadius:10,
    border:'1px solid rgba(255,255,255,0.06)',
    marginBottom:8,
    background:'rgba(255,255,255,0.02)',
    cursor:'default', transition:'all 0.15s',
  },
  restoreBtn: {
    display:'inline-flex', alignItems:'center', gap:4,
    padding:'3px 10px', borderRadius:6,
    border:'1px solid rgba(124,58,237,0.3)',
    background:'rgba(124,58,237,0.1)',
    color:'#a78bfa', cursor:'pointer', fontSize:10.5,
    fontFamily:"'DM Sans', sans-serif",
  },
};