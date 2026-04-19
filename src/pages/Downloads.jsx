import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Download, ShoppingBag, Eye, EyeOff, Lock, Archive,
    ChevronDown, Cloud, Search, ArrowLeft, RefreshCw, Key,
    Sparkles, CheckCircle, Copy, Package, Shield
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import apiService from '../services/api';
import toast from 'react-hot-toast';

const INR = (v) => `₹${Number(v || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
function CredentialRenderer({ credentials, productId, onReveal, revealedItems, onCopy, copiedItems }) {
    if (!credentials) return null;

    const renderItem = (key, value) => {
        const itemId = `${productId}-${key}`;
        const isCopied = copiedItems[itemId];

        return (
            <div key={key} className="bg-gray-50/80 border border-gray-100 rounded-xl p-3 flex items-center justify-between group transition-all hover:border-blue-200">
                <div className="flex-1 min-w-0 pr-4">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">{key.replace('_', ' ')}</p>
                    <div className="relative">
                        <div 
                            className="text-sm text-gray-900 prose prose-sm max-w-none prose-blue"
                            dangerouslySetInnerHTML={{ __html: String(value) }}
                        />
                    </div>
                </div>
                <button 
                    onClick={() => onCopy(String(value), itemId)}
                    className={`p-2 rounded-lg transition-all ${isCopied ? 'bg-green-500 text-white' : 'bg-white text-gray-400 hover:text-blue-600 hover:bg-blue-50 border border-gray-100'}`}
                >
                    {isCopied ? <CheckCircle size={14} className="animate-in zoom-in" /> : <Copy size={14} />}
                </button>
            </div>
        );
    };

    if (typeof credentials === 'string') {
        return <div className="space-y-2">{renderItem('Content', credentials)}</div>;
    }
    
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {Object.entries(credentials).map(([k, v]) => renderItem(k, v))}
        </div>
    );
}

function DownloadCard({ item, revealedItems, onReveal, copiedItems, onCopy }) {
    const [expanded, setExpanded] = useState(false);

    return (
        <motion.div layout className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden transition-all hover:shadow-xl hover:shadow-blue-500/5 group">
            {/* Header */}
            <div className="px-6 py-5 flex items-center justify-between bg-gradient-to-r from-gray-50 to-transparent">
                <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-white border border-gray-100 shadow-sm overflow-hidden flex-shrink-0 flex items-center justify-center group-hover:scale-105 transition-transform">
                        {item.image ? (
                            <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                        ) : (
                            <Archive size={24} className="text-gray-200" />
                        )}
                    </div>
                    <div>
                        <h3 className="font-extrabold text-gray-900 text-lg leading-tight">{item.name}</h3>
                        <div className="flex items-center gap-2 mt-1">
                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{item._id?.slice(-8).toUpperCase()}</span>
                            <span className="w-1 h-1 bg-gray-200 rounded-full" />
                            <span className="text-xs font-bold text-gray-400">
                                {new Date(item.purchaseDate || new Date()).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                            </span>
                        </div>
                    </div>
                </div>
                <div className="text-right flex flex-col items-end">
                    <p className="font-black text-gray-900 text-lg mb-1">{INR(item.price)}</p>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter bg-emerald-50 text-emerald-600 border border-emerald-100">
                        <Sparkles size={10} /> Delivered
                    </span>
                </div>
            </div>

            <div className="px-6 pb-6">
                {/* Visual Content Tags */}
                {(item.credentials || item.fileUrl) && (
                    <div className="flex flex-wrap gap-2 mb-4">
                        {item.credentials && (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-600 text-[10px] font-bold border border-blue-100">
                                <Lock size={12} /> Encrypted Login
                            </span>
                        )}
                        {item.fileUrl && (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-purple-50 text-purple-600 text-[10px] font-bold border border-purple-100">
                                <Download size={12} /> Digital Files
                            </span>
                        )}
                    </div>
                )}

                <div className="flex gap-2">
                    {item.fileUrl && (
                        <button 
                            onClick={() => {
                                const url = item.fileUrl.startsWith('http') 
                                    ? item.fileUrl 
                                    : `${apiService.defaults.baseURL || 'https://revonex-backend.onrender.com'}/uploads/${item.fileUrl.replace('/uploads/', '')}`;
                                window.open(url, '_blank');
                            }}
                            className="flex-1 flex items-center justify-center gap-2 px-6 py-3.5 bg-gray-900 text-white rounded-2xl text-sm font-black hover:bg-black transition-all hover:shadow-lg hover:shadow-gray-950/20 active:scale-95"
                        >
                            <Cloud size={18} /> Download Asset
                        </button>
                    )}
                    <button 
                        onClick={() => setExpanded(!expanded)}
                        className={`px-6 py-3.5 rounded-2xl text-sm font-black transition-all flex items-center justify-center gap-2 ${
                            expanded ? 'bg-gray-100 text-gray-600' : 'bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-100/50'
                        } ${!item.fileUrl ? 'w-full' : ''}`}
                    >
                        {expanded ? 'Hide Details' : item.credentials ? 'Reveal Credentials' : 'Manage Item'}
                        <ChevronDown size={18} className={`transition-transform duration-300 ${expanded ? 'rotate-180' : ''}`} />
                    </button>
                </div>

                <AnimatePresence>
                    {expanded && (
                        <motion.div 
                            initial={{ height: 0, opacity: 0 }} 
                            animate={{ height: 'auto', opacity: 1 }} 
                            exit={{ height: 0, opacity: 0 }} 
                            className="overflow-hidden"
                        >
                            <div className="mt-6 pt-6 border-t border-dashed border-gray-100 space-y-5">
                                {item.credentials ? (
                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between">
                                            <h4 className="text-sm font-black text-gray-900 flex items-center gap-2">
                                                <Shield size={18} className="text-blue-500" /> Access Details
                                            </h4>
                                        </div>

                                        {/* Display specific inventory photo and color if present */}
                                        {(item.photoUrl || item.color) && (
                                            <div className="flex flex-wrap gap-4 items-center bg-gray-50 rounded-xl p-4 border border-gray-100">
                                                {item.photoUrl && (
                                                    <div className="flex items-center gap-3">
                                                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Logo / Image</span>
                                                        <div className="w-16 h-16 rounded-xl overflow-hidden border border-gray-200">
                                                            <img 
                                                                src={item.photoUrl.startsWith('http') ? item.photoUrl : `${apiService.defaults.baseURL || 'https://revonex-backend.onrender.com'}/uploads/${item.photoUrl.replace('/uploads/', '')}`} 
                                                                alt="Inventory asset" 
                                                                className="w-full h-full object-cover" 
                                                            />
                                                        </div>
                                                    </div>
                                                )}
                                                
                                                {item.color && (
                                                    <div className="flex items-center gap-3 ml-2">
                                                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Color</span>
                                                        <div 
                                                            className="w-10 h-10 rounded-full shadow-sm border-4 border-white ring-1 ring-gray-200" 
                                                            style={{ backgroundColor: item.color }} 
                                                            title={item.color}
                                                        ></div>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                        
                                        <CredentialRenderer 
                                            credentials={item.credentials} 
                                            productId={item._id}
                                            revealedItems={revealedItems}
                                            onReveal={onReveal}
                                            copiedItems={copiedItems}
                                            onCopy={onCopy}
                                        />
                                    </div>
                                ) : (
                                    <div className="text-center py-6 bg-gray-50 rounded-3xl border border-gray-100">
                                        <Package size={32} className="text-gray-200 mx-auto mb-2" />
                                        <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">No Credentials Required</p>
                                    </div>
                                )}

                                {item.description && (
                                    <div className="bg-blue-50/50 rounded-2xl p-4 border border-blue-100/30">
                                        <p className="text-xs text-blue-600/60 font-black uppercase tracking-widest mb-2">Instructions</p>
                                        <p className="text-sm text-gray-600 leading-relaxed font-medium">{item.description}</p>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </motion.div>
    );
}


export default function Downloads() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [downloads, setDownloads] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [revealedItems, setRevealedItems] = useState({});
    const [copiedItems, setCopiedItems] = useState({});

    const fetchDownloads = async () => {
        if (!user) return;
        setLoading(true);
        try {
            const r = await apiService.get('/api/orders/user/downloads');
            if (r.data?.success) {
                setDownloads(r.data.data || []);
            }
        } catch { 
            toast.error('Failed to load your digital purchases'); 
        } finally { 
            setLoading(false); 
        }
    };

    useEffect(() => { fetchDownloads(); }, [user]);

    const handleReveal = (itemId) => {
        setRevealedItems(prev => ({ ...prev, [itemId]: true }));
    };

    const handleCopy = async (text, itemId) => {
        try {
            await navigator.clipboard.writeText(text);
            setCopiedItems(prev => ({ ...prev, [itemId]: true }));
            toast.success('Copied to clipboard!');
            setTimeout(() => {
                setCopiedItems(prev => ({ ...prev, [itemId]: false }));
            }, 2000);
        } catch {
            toast.error('Failed to copy');
        }
    };

    const filtered = (downloads || []).filter(d => {
        if (!d) return false;
        const name = d.name || d.productName || 'Unnamed Asset';
        const orderId = d.orderId || d._id || '';
        return search ? 
                 name.toLowerCase().includes(search.toLowerCase()) ||
                 orderId.toLowerCase().includes(search.toLowerCase()) : true;
    });

    if (!user) return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4 font-inter">
            <div className="max-w-md w-full text-center space-y-6">
                <div className="w-24 h-24 bg-white rounded-[2.5rem] shadow-xl flex items-center justify-center mx-auto text-blue-500 animate-bounce">
                    <Lock size={40} />
                </div>
                <div>
                    <h2 className="text-3xl font-black text-gray-900 mb-2">Login Required</h2>
                    <p className="text-gray-400 font-medium">Please sign in to access your digital vault and past purchases.</p>
                </div>
                <button 
                    onClick={() => navigate('/login')} 
                    className="w-full py-4 bg-gray-900 text-white rounded-3xl font-black hover:bg-black transition-all hover:shadow-2xl hover:shadow-gray-950/20 active:scale-95"
                >
                    Login to Continue
                </button>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-[#F8FAFC] font-inter">
            {/* Top Navigation */}
            <div className="bg-white/80 backdrop-blur-xl border-b border-gray-100 sticky top-0 z-30">
                <div className="max-w-4xl mx-auto px-6 py-5 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <button onClick={() => navigate(-1)} className="p-3 rounded-2xl bg-gray-50 hover:bg-gray-100 text-gray-600 transition-colors">
                            <ArrowLeft size={20} />
                        </button>
                        <div>
                            <h1 className="text-2xl font-black text-gray-900 tracking-tight">Your Digital Vault</h1>
                            <div className="flex items-center gap-2">
                                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{downloads.length} Assets Secured</p>
                            </div>
                        </div>
                    </div>
                    <button onClick={fetchDownloads} className="p-3 rounded-2xl bg-gray-50 hover:bg-gray-100 text-gray-400 transition-colors">
                        <RefreshCw size={20} className={loading ? "animate-spin" : ""} />
                    </button>
                </div>
            </div>

            <main className="max-w-4xl mx-auto px-6 py-8 space-y-8">
                {/* Search & Filter */}
                <div className="relative group">
                    <div className="absolute inset-y-0 left-6 flex items-center pointer-events-none text-gray-400">
                        <Search size={20} className="group-focus-within:text-blue-500 transition-colors" />
                    </div>
                    <input 
                        value={search} 
                        onChange={e => setSearch(e.target.value)} 
                        placeholder="Search assets, products, or order IDs..."
                        className="w-full pl-14 pr-6 py-5 bg-white border border-gray-100 rounded-[2rem] text-sm font-bold focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none placeholder-gray-400 shadow-sm transition-all" 
                    />
                </div>

                {/* Banner */}
                <div className="bg-gradient-to-br from-gray-900 to-blue-900 rounded-[2.5rem] p-8 text-white relative overflow-hidden shadow-2xl shadow-blue-900/10">
                    <div className="relative z-10 space-y-2">
                        <h2 className="text-3xl font-black tracking-tight">Access Your Content</h2>
                        <p className="text-blue-200/80 font-medium max-w-sm">All your digital products, licenses, and files are securely stored here and ready for use.</p>
                    </div>
                    <Cloud className="absolute -right-10 -bottom-10 w-64 h-64 text-white/5 rotate-12" />
                </div>

                {/* Downloads List */}
                {loading ? (
                    <div className="space-y-6">
                        {[1, 2, 3].map(i => <div key={i} className="bg-white rounded-[2rem] h-32 animate-pulse border border-gray-50 shadow-sm" />)}
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="bg-white rounded-[3rem] border border-gray-100 p-20 text-center shadow-sm">
                        <div className="w-20 h-20 bg-gray-50 rounded-[2rem] flex items-center justify-center mx-auto mb-6 text-gray-200">
                            <Archive size={32} />
                        </div>
                        <h3 className="text-2xl font-black text-gray-900 mb-2">{search ? 'No matches found' : 'Your vault is empty'}</h3>
                        <p className="text-gray-400 font-medium max-w-xs mx-auto">
                            {search ? 'Try adjusting your search terms to find what you\'re looking for.' : 'Once you purchase digital products, they will appear here instantly.'}
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-6 pb-20">
                        {filtered.map((item, idx) => (
                            <DownloadCard 
                                key={item._id || idx} 
                                item={item} 
                                revealedItems={revealedItems}
                                onReveal={handleReveal}
                                copiedItems={copiedItems}
                                onCopy={handleCopy}
                            />
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}
