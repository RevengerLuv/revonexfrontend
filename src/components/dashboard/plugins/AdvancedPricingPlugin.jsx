import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Tag, Plus, Trash2, Edit3, ToggleLeft, ToggleRight, Zap, Clock, Percent, DollarSign, Package, X, ChevronRight, AlertTriangle, CheckCircle, Loader, ArrowLeft } from 'lucide-react';
import api from '../../../services/api';
import toast from 'react-hot-toast';

const RULE_TYPES = [
  { id: 'percentage', label: 'Percentage Off', icon: Percent, color: '#6366f1', desc: 'Discount by a percentage of the price' },
  { id: 'fixed', label: 'Fixed Amount', icon: DollarSign, color: '#10b981', desc: 'Subtract a fixed amount from price' },
  { id: 'bulk', label: 'Bulk Discount', icon: Package, color: '#8b5cf6', desc: 'Discount when buying multiple items' },
  { id: 'scheduled', label: 'Scheduled Sale', icon: Clock, color: '#f59e0b', desc: 'Time-limited sale campaign' },
  { id: 'flash', label: 'Flash Sale', icon: Zap, color: '#ef4444', desc: 'Short burst sale with countdown' },
];

const TYPE_COLORS = { percentage: '#6366f1', fixed: '#10b981', bulk: '#8b5cf6', scheduled: '#f59e0b', flash: '#ef4444' };

const STATUS_STYLES = {
  active: { bg: 'bg-emerald-500/20', text: 'text-emerald-400', label: 'Active' },
  paused: { bg: 'bg-gray-500/20', text: 'text-gray-400', label: 'Paused' },
  scheduled: { bg: 'bg-amber-500/20', text: 'text-amber-400', label: 'Scheduled' },
  expired: { bg: 'bg-red-500/20', text: 'text-red-400', label: 'Expired' },
  'flash-active': { bg: 'bg-red-500/20', text: 'text-red-400', label: '⚡ LIVE' },
  'flash-expired': { bg: 'bg-red-500/20', text: 'text-red-300', label: 'Flash Ended' },
};

function getDiscountLabel(rule) {
  const a = rule.action || {};
  switch (rule.ruleType) {
    case 'percentage': return `${a.discountPercent || 0}% off`;
    case 'fixed': return `₹${a.discountAmount || 0} off`;
    case 'bulk': return `${a.bulkDiscountPercent || 0}% off (${rule.conditions?.minQuantity || 2}+ qty)`;
    case 'scheduled': return a.scheduledDiscountPercent ? `${a.scheduledDiscountPercent}% off` : `₹${a.scheduledDiscountAmount || 0} off`;
    case 'flash': return `${a.flashDiscountPercent || 0}% off (${rule.schedule?.flashDurationHours || 0}h)`;
    default: return '-';
  }
}

function getTargetLabel(rule) {
  const c = rule.conditions || {};
  switch (c.applyTo) {
    case 'all': return 'All Products';
    case 'category': return `Categories: ${(c.categoryNames || []).join(', ')}`;
    case 'tag': return `Tags: ${(c.tagNames || []).join(', ')}`;
    case 'specific_products': return `${(c.productIds || []).length} product(s)`;
    default: return 'All Products';
  }
}

// ─── DRAWER COMPONENT ───
function RuleDrawer({ open, onClose, store, editRule, onSaved }) {
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: '', ruleType: '', priority: 0, isActive: true,
    conditions: { applyTo: 'all', categoryNames: [], tagNames: [], productIds: [], minQuantity: 2 },
    action: {}, schedule: { startDate: '', endDate: '', flashDurationHours: 6 }
  });

  useEffect(() => {
    if (editRule) {
      setForm({
        name: editRule.name || '',
        ruleType: editRule.ruleType || '',
        priority: editRule.priority || 0,
        isActive: editRule.isActive ?? true,
        conditions: editRule.conditions || { applyTo: 'all', categoryNames: [], tagNames: [], productIds: [], minQuantity: 2 },
        action: editRule.action || {},
        schedule: {
          startDate: editRule.schedule?.startDate ? new Date(editRule.schedule.startDate).toISOString().slice(0, 16) : '',
          endDate: editRule.schedule?.endDate ? new Date(editRule.schedule.endDate).toISOString().slice(0, 16) : '',
          flashDurationHours: editRule.schedule?.flashDurationHours || 6
        }
      });
      setStep(2);
    } else {
      setForm({ name: '', ruleType: '', priority: 0, isActive: true, conditions: { applyTo: 'all', categoryNames: [], tagNames: [], productIds: [], minQuantity: 2 }, action: {}, schedule: { startDate: '', endDate: '', flashDurationHours: 6 } });
      setStep(1);
    }
  }, [editRule, open]);

  const set = (path, val) => {
    setForm(prev => {
      const copy = JSON.parse(JSON.stringify(prev));
      const parts = path.split('.');
      let obj = copy;
      for (let i = 0; i < parts.length - 1; i++) obj = obj[parts[i]];
      obj[parts[parts.length - 1]] = val;
      return copy;
    });
  };

  const handleSave = async () => {
    if (!form.name.trim()) return toast.error('Rule name is required');
    if (!form.ruleType) return toast.error('Select a rule type');
    setSaving(true);
    try {
      const payload = JSON.parse(JSON.stringify(form));
      // Strip zero/falsy action values so backend validation passes cleanly
      if (payload.action) {
        Object.keys(payload.action).forEach(k => {
          if (!payload.action[k]) delete payload.action[k];
        });
      }
      if (payload.schedule.startDate) payload.schedule.startDate = new Date(payload.schedule.startDate).toISOString();
      if (payload.schedule.endDate) payload.schedule.endDate = new Date(payload.schedule.endDate).toISOString();
      if (!payload.schedule.startDate) delete payload.schedule.startDate;
      if (!payload.schedule.endDate) delete payload.schedule.endDate;
      if (editRule) {
        await api.patch(`/api/plugins/advanced-pricing/${store._id}/rules/${editRule._id}`, payload);
        toast.success('Rule updated!');
      } else {
        await api.post(`/api/plugins/advanced-pricing/${store._id}/rules`, payload);
        toast.success('Rule created!');
      }
      onSaved();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to save rule');
    } finally { setSaving(false); }
  };

  const inp = 'w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/30 transition-all';
  const lbl = 'block text-xs font-semibold text-gray-400 mb-1.5 uppercase tracking-wider';

  if (!open) return null;

  return (
    <AnimatePresence>
      <motion.div key="backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50" onClick={onClose} />
      <motion.div key="drawer" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="fixed right-0 top-0 h-full w-full max-w-lg bg-[#0f0f1a] border-l border-white/10 z-50 overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white">{editRule ? 'Edit Rule' : 'Create Pricing Rule'}</h2>
            <button onClick={onClose} className="p-2 rounded-lg hover:bg-white/10 text-gray-400"><X size={20} /></button>
          </div>

          {/* Step 1: Select Type */}
          {step === 1 && (
            <div className="space-y-3">
              <p className="text-sm text-gray-400 mb-4">Choose the type of pricing rule:</p>
              {RULE_TYPES.map(t => (
                <motion.button key={t.id} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  onClick={() => { set('ruleType', t.id); setStep(2); }}
                  className={`w-full p-4 rounded-xl border text-left flex items-center gap-4 transition-all ${form.ruleType === t.id ? 'border-purple-500 bg-purple-500/10' : 'border-white/10 bg-white/5 hover:border-white/20'}`}>
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: `${t.color}20` }}>
                    <t.icon size={20} style={{ color: t.color }} />
                  </div>
                  <div><p className="font-semibold text-white text-sm">{t.label}</p><p className="text-xs text-gray-500">{t.desc}</p></div>
                  <ChevronRight size={16} className="ml-auto text-gray-600" />
                </motion.button>
              ))}
            </div>
          )}

          {/* Step 2: Configure */}
          {step >= 2 && (
            <div className="space-y-5">
              {!editRule && (
                <button onClick={() => setStep(1)} className="flex items-center gap-1 text-xs text-gray-500 hover:text-white mb-2"><ArrowLeft size={14} /> Change type</button>
              )}
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${TYPE_COLORS[form.ruleType]}20` }}>
                  {(() => { const T = RULE_TYPES.find(t => t.id === form.ruleType); return T ? <T.icon size={16} style={{ color: T.color }} /> : null; })()}
                </div>
                <span className="text-sm font-semibold text-white capitalize">{form.ruleType} Rule</span>
              </div>

              <div><label className={lbl}>Rule Name *</label><input className={inp} value={form.name} onChange={e => set('name', e.target.value)} placeholder="e.g. Summer Sale 20% Off" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className={lbl}>Priority (0-999)</label><input type="number" className={inp} value={form.priority} onChange={e => set('priority', parseInt(e.target.value) || 0)} min="0" max="999" /></div>
                <div><label className={lbl}>Status</label>
                  <button onClick={() => set('isActive', !form.isActive)} className={`w-full py-3 px-4 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 border transition-all ${form.isActive ? 'bg-emerald-500/20 border-emerald-500/30 text-emerald-400' : 'bg-white/5 border-white/10 text-gray-500'}`}>
                    {form.isActive ? <><ToggleRight size={18} /> Active</> : <><ToggleLeft size={18} /> Paused</>}
                  </button>
                </div>
              </div>

              {/* Target */}
              <div><label className={lbl}>Apply To</label>
                <div className="flex flex-wrap gap-2">
                  {['all', 'category', 'tag', 'specific_products'].map(v => (
                    <button key={v} onClick={() => set('conditions.applyTo', v)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${form.conditions.applyTo === v ? 'bg-purple-500/20 border-purple-500/40 text-purple-300' : 'bg-white/5 border-white/10 text-gray-500 hover:border-white/20'}`}>
                      {v === 'all' ? 'All Products' : v === 'category' ? 'By Category' : v === 'tag' ? 'By Tag' : 'Specific Products'}
                    </button>
                  ))}
                </div>
              </div>
              {form.conditions.applyTo === 'category' && (
                <div><label className={lbl}>Category Names (comma separated)</label><input className={inp} value={(form.conditions.categoryNames || []).join(', ')} onChange={e => set('conditions.categoryNames', e.target.value.split(',').map(s => s.trim()).filter(Boolean))} placeholder="Electronics, Clothing" /></div>
              )}
              {form.conditions.applyTo === 'tag' && (
                <div><label className={lbl}>Tag Names (comma separated)</label><input className={inp} value={(form.conditions.tagNames || []).join(', ')} onChange={e => set('conditions.tagNames', e.target.value.split(',').map(s => s.trim()).filter(Boolean))} placeholder="sale, new-arrival" /></div>
              )}

              {/* Discount Action */}
              <div className="pt-2 border-t border-white/5">
                <label className={lbl}>Discount Configuration</label>
                {form.ruleType === 'percentage' && (
                  <div><input type="number" className={inp} value={form.action.discountPercent || ''} onChange={e => set('action.discountPercent', parseInt(e.target.value) || 0)} placeholder="e.g. 15" min="1" max="99" /><p className="text-xs text-gray-600 mt-1">Percentage off (1-99%)</p></div>
                )}
                {form.ruleType === 'fixed' && (
                  <div><input type="number" className={inp} value={form.action.discountAmount || ''} onChange={e => set('action.discountAmount', parseFloat(e.target.value) || 0)} placeholder="e.g. 100" min="1" /><p className="text-xs text-gray-600 mt-1">Fixed amount in ₹</p></div>
                )}
                {form.ruleType === 'bulk' && (
                  <div className="grid grid-cols-2 gap-3">
                    <div><input type="number" className={inp} value={form.conditions.minQuantity || ''} onChange={e => set('conditions.minQuantity', parseInt(e.target.value) || 2)} placeholder="Min qty" min="2" /><p className="text-xs text-gray-600 mt-1">Min quantity</p></div>
                    <div><input type="number" className={inp} value={form.action.bulkDiscountPercent || ''} onChange={e => set('action.bulkDiscountPercent', parseInt(e.target.value) || 0)} placeholder="% off" min="1" max="99" /><p className="text-xs text-gray-600 mt-1">% discount</p></div>
                  </div>
                )}
                {form.ruleType === 'scheduled' && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div><label className={lbl}>Start</label><input type="datetime-local" className={inp} value={form.schedule.startDate || ''} onChange={e => set('schedule.startDate', e.target.value)} /></div>
                      <div><label className={lbl}>End</label><input type="datetime-local" className={inp} value={form.schedule.endDate || ''} onChange={e => set('schedule.endDate', e.target.value)} /></div>
                    </div>
                    <input type="number" className={inp} value={form.action.scheduledDiscountPercent || ''} onChange={e => set('action.scheduledDiscountPercent', parseInt(e.target.value) || 0)} placeholder="Discount %" min="1" max="99" />
                  </div>
                )}
                {form.ruleType === 'flash' && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div><label className={lbl}>Start Time</label><input type="datetime-local" className={inp} value={form.schedule.startDate || ''} onChange={e => set('schedule.startDate', e.target.value)} /></div>
                      <div><label className={lbl}>Duration (hours)</label><input type="number" className={inp} value={form.schedule.flashDurationHours || ''} onChange={e => set('schedule.flashDurationHours', parseInt(e.target.value) || 1)} min="1" max="48" /></div>
                    </div>
                    <div><input type="number" className={inp} value={form.action.flashDiscountPercent || ''} onChange={e => set('action.flashDiscountPercent', parseInt(e.target.value) || 0)} placeholder="Flash discount %" min="1" max="99" /><p className="text-xs text-gray-600 mt-1">Percentage off during flash sale</p></div>
                  </div>
                )}
              </div>

              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleSave} disabled={saving}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold text-sm shadow-lg hover:shadow-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2 mt-4">
                {saving ? <><Loader size={16} className="animate-spin" /> Saving...</> : <><CheckCircle size={16} /> {editRule ? 'Update Rule' : 'Create Rule'}</>}
              </motion.button>
            </div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

// ─── MAIN COMPONENT ───
export default function AdvancedPricingPlugin({ store }) {
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editRule, setEditRule] = useState(null);

  const fetchRules = useCallback(async () => {
    if (!store?._id) return;
    try {
      setLoading(true);
      const r = await api.get(`/api/plugins/advanced-pricing/${store._id}/rules`);
      setRules(r.data?.data?.rules || []);
    } catch { toast.error('Failed to load pricing rules'); }
    finally { setLoading(false); }
  }, [store?._id]);

  useEffect(() => { fetchRules(); }, [fetchRules]);

  const handleDelete = async (ruleId) => {
    if (!window.confirm('Delete this pricing rule?')) return;
    try {
      await api.delete(`/api/plugins/advanced-pricing/${store._id}/rules/${ruleId}`);
      toast.success('Rule deleted');
      fetchRules();
    } catch { toast.error('Failed to delete rule'); }
  };

  const handleToggle = async (ruleId) => {
    try {
      await api.patch(`/api/plugins/advanced-pricing/${store._id}/rules/${ruleId}/toggle`);
      fetchRules();
    } catch { toast.error('Failed to toggle rule'); }
  };

  const activeCount = rules.filter(r => ['active', 'flash-active'].includes(r.computedStatus)).length;
  const flashCount = rules.filter(r => r.computedStatus === 'flash-active').length;

  return (
    <div className="min-h-screen p-6 space-y-6" style={{ fontFamily: "'Inter', system-ui, sans-serif" }}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-500 to-red-600 flex items-center justify-center shadow-lg"><Tag size={20} className="text-white" /></div>
            Pricing Rules
          </h1>
          <p className="text-sm text-gray-500 mt-1">Automate product discounts with smart pricing rules</p>
        </div>
        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => { setEditRule(null); setDrawerOpen(true); }}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold text-sm shadow-lg flex items-center gap-2">
          <Plus size={16} /> New Rule
        </motion.button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Rules', value: rules.length, color: '#6366f1' },
          { label: 'Active', value: activeCount, color: '#10b981' },
          { label: 'Flash Sales', value: flashCount, color: '#ef4444' },
          { label: 'Paused', value: rules.filter(r => r.computedStatus === 'paused').length, color: '#6b7280' },
        ].map(s => (
          <div key={s.label} className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-4">
            <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">{s.label}</p>
            <p className="text-2xl font-bold mt-1" style={{ color: s.color }}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Rules Table */}
      {loading ? (
        <div className="flex items-center justify-center py-20"><Loader size={24} className="animate-spin text-purple-500" /></div>
      ) : rules.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center"><Tag size={36} className="text-purple-400" /></div>
          <h3 className="text-lg font-bold text-white mb-2">No Pricing Rules Yet</h3>
          <p className="text-sm text-gray-500 max-w-sm mx-auto mb-6">Create your first rule to automate product discounts.</p>
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => { setEditRule(null); setDrawerOpen(true); }}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold text-sm shadow-lg inline-flex items-center gap-2">
            <Plus size={16} /> Create First Rule
          </motion.button>
        </div>
      ) : (
        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-white/10">
                {['Name', 'Type', 'Applies To', 'Discount', 'Status', 'Actions'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {rules.map(rule => {
                  const st = STATUS_STYLES[rule.computedStatus] || STATUS_STYLES.paused;
                  const tc = TYPE_COLORS[rule.ruleType] || '#6b7280';
                  return (
                    <motion.tr key={rule._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                      <td className="px-4 py-3"><span className="font-semibold text-white">{rule.name}</span><br /><span className="text-xs text-gray-600">Priority: {rule.priority}</span></td>
                      <td className="px-4 py-3"><span className="px-2 py-1 rounded-md text-xs font-bold uppercase tracking-wider" style={{ background: `${tc}20`, color: tc }}>{rule.ruleType}</span></td>
                      <td className="px-4 py-3 text-gray-400 text-xs">{getTargetLabel(rule)}</td>
                      <td className="px-4 py-3 text-white font-semibold text-xs">{getDiscountLabel(rule)}</td>
                      <td className="px-4 py-3"><span className={`px-2 py-1 rounded-md text-xs font-bold ${st.bg} ${st.text}`}>{st.label}</span></td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button onClick={() => handleToggle(rule._id)} className="p-1.5 rounded-lg hover:bg-white/10 text-gray-500 hover:text-white transition-colors" title="Toggle">
                            {rule.isActive ? <ToggleRight size={16} className="text-emerald-400" /> : <ToggleLeft size={16} />}
                          </button>
                          <button onClick={() => { setEditRule(rule); setDrawerOpen(true); }} className="p-1.5 rounded-lg hover:bg-white/10 text-gray-500 hover:text-blue-400 transition-colors" title="Edit"><Edit3 size={14} /></button>
                          <button onClick={() => handleDelete(rule._id)} className="p-1.5 rounded-lg hover:bg-white/10 text-gray-500 hover:text-red-400 transition-colors" title="Delete"><Trash2 size={14} /></button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <RuleDrawer open={drawerOpen} onClose={() => { setDrawerOpen(false); setEditRule(null); }} store={store} editRule={editRule} onSaved={fetchRules} />
    </div>
  );
}
