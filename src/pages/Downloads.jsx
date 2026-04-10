import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Download, ShoppingBag, Eye, EyeOff, Lock, Archive,
    ChevronDown, Cloud, Search, ArrowLeft, RefreshCw, Key
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import apiService from '../services/api';
import toast from 'react-hot-toast';

const INR = (v) => `₹${Number(v || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

function CredentialRenderer({ credentials }) {
    if (!credentials) return null;

    if (typeof credentials === 'string') {
        const lines = credentials.split('\n').filter(l => l.trim().length > 0);
        return (
            <div className="bg-gray-50 rounded-xl p-4 border border-gray-100 font-mono text-sm break-all text-gray-700 space-y-2">
                {lines.map((l, i) => <div key={i}>{l}</div>)}
            </div>
        );
    }
    
    // If it's an object with username/password etc
    return (
        <div className="bg-gray-50 rounded-xl p-4 border border-gray-100 space-y-3 font-mono text-sm">
            {Object.entries(credentials).map(([k, v]) => (
                <div key={k} className="flex flex-col sm:flex-row gap-1 sm:gap-4 border-b border-gray-200/50 pb-2 last:border-0 last:pb-0">
                    <span className="text-gray-500 font-semibold capitalize min-w-[100px]">{k.replace('_', ' ')}:</span>
                    <span className="font-bold text-gray-900 break-all">{String(v)}</span>
                </div>
            ))}
        </div>
    );
}

function DownloadCard({ item }) {
    const [expanded, setExpanded] = useState(false);
    const [showCreds, setShowCreds] = useState(false);

    return (
        <motion.div layout className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden transition-shadow hover:shadow-md">
            {/* Header / Preview */}
            <div className="px-5 py-4 flex items-center justify-between border-b border-gray-50">
                <div>
                    <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Order ID</p>
                    <p className="font-black text-gray-900 text-sm">{item.orderId || item._id?.slice(-10).toUpperCase()}</p>
                </div>
                <div className="text-right">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-green-50 text-green-600">
                        <Download size={11} /> Ready
                    </span>
                </div>
            </div>

            <div className="px-5 py-4">
                <div className="flex gap-4 items-center">
                    <div className="w-16 h-16 rounded-xl bg-gray-50 border border-gray-100 overflow-hidden flex-shrink-0">
                        {item.image ? (
                            <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-300">
                                <Archive size={24} />
                            </div>
                        )}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="font-bold text-gray-900 text-base line-clamp-1">{item.name}</p>
                        <p className="text-xs text-gray-400 font-medium mt-1">
                            Purchased: {new Date(item.purchaseDate || new Date()).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </p>
                    </div>
                    <div className="text-right flex-shrink-0">
                        <p className="font-black text-gray-900">{INR(item.price)}</p>
                    </div>
                </div>

                {/* Primary Access Button (if not expanded) */}
                {!expanded && item.credentials && (
                    <button 
                        onClick={() => setExpanded(true)}
                        className="mt-4 w-full py-2.5 bg-blue-50 text-blue-600 rounded-xl font-bold text-sm hover:bg-blue-100 transition-colors flex items-center justify-center gap-2"
                    >
                        <Key size={16} /> View Credentials
                    </button>
                )}
                {!expanded && !item.credentials && (
                     <button 
                        onClick={() => setExpanded(true)}
                        className="mt-4 w-full py-2.5 bg-gray-50 text-gray-600 rounded-xl font-bold text-sm hover:bg-gray-100 transition-colors flex items-center justify-center gap-2"
                    >
                        View Details <ChevronDown size={16} />
                    </button>
                )}
            </div>

            {/* Expanded Details */}
            <AnimatePresence>
                {expanded && (
                    <motion.div 
                        initial={{ height: 0, opacity: 0 }} 
                        animate={{ height: 'auto', opacity: 1 }} 
                        exit={{ height: 0, opacity: 0 }} 
                        className="overflow-hidden bg-gray-50/50"
                    >
                        <div className="px-5 pb-5 border-t border-gray-50 pt-4 space-y-4">
                            {item.credentials ? (
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                        <h4 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                                            <Lock size={16} className="text-gray-400" /> Secure Credentials
                                        </h4>
                                        <button 
                                            onClick={() => setShowCreds(!showCreds)}
                                            className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1"
                                        >
                                            {showCreds ? <><EyeOff size={14} /> Hide</> : <><Eye size={14} /> Reveal</>}
                                        </button>
                                    </div>
                                    
                                    <div className="relative">
                                        <div className={`transition-all duration-300 ${!showCreds ? 'filter blur-md select-none pointer-events-none' : ''}`}>
                                            <CredentialRenderer credentials={item.credentials} />
                                        </div>
                                        
                                        {!showCreds && (
                                            <div className="absolute inset-0 flex items-center justify-center z-10">
                                                <button 
                                                    onClick={() => setShowCreds(true)}
                                                    className="px-4 py-2 bg-white/90 backdrop-blur shadow-sm rounded-lg text-sm font-bold border border-gray-200 text-gray-700 hover:text-black hover:bg-white"
                                                >
                                                    Reveal Contents
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                    <p className="text-xs text-gray-400 mt-2 italic text-center">
                                        Please store these details securely.
                                    </p>
                                </div>
                            ) : (
                                <div className="text-center py-4 bg-white rounded-xl border border-gray-100">
                                    <Archive size={24} className="text-gray-300 mx-auto mb-2" />
                                    <p className="text-sm text-gray-500 font-medium">No credentials attached to this product.</p>
                                </div>
                            )}

                            {item.fileUrl && (
                                <button 
                                    onClick={() => window.open(item.fileUrl, '_blank')}
                                    className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gray-900 text-white rounded-xl text-sm font-bold hover:bg-black transition-colors shadow-lg shadow-gray-900/20"
                                >
                                    <Cloud size={16} /> Download Files
                                </button>
                            )}

                            <button onClick={() => { setExpanded(false); setShowCreds(false); }} className="w-full flex items-center justify-center text-xs text-gray-400 hover:text-gray-600 font-semibold py-2">
                                Collapse
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
}

export default function Downloads() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [downloads, setDownloads] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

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

    const filtered = downloads.filter(d =>
        search ? (d.orderId || '').toLowerCase().includes(search.toLowerCase()) ||
                 (d.name || '').toLowerCase().includes(search.toLowerCase()) : true
    );

    if (!user) return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
            <div className="text-center">
                <Cloud className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h2 className="text-xl font-black text-gray-900 mb-2">Login to view your downloads</h2>
                <button onClick={() => navigate('/login')} className="px-6 py-3 bg-gray-900 text-white rounded-xl font-bold hover:bg-black transition-colors">Login</button>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Top Bar */}
            <div className="bg-white border-b border-gray-100 sticky top-0 z-20 shadow-sm">
                <div className="max-w-3xl mx-auto px-4 py-4 flex items-center gap-3">
                    <button onClick={() => navigate(-1)} className="p-2 rounded-xl hover:bg-gray-100 text-gray-600 transition-colors">
                        <ArrowLeft size={20} />
                    </button>
                    <div>
                        <h1 className="text-xl font-black text-gray-900">Digital Downloads</h1>
                        <p className="text-xs text-gray-400 font-medium">{downloads.length} purchases</p>
                    </div>
                    <button onClick={fetchDownloads} className="ml-auto p-2 rounded-xl hover:bg-gray-100 text-gray-400 transition-colors">
                        <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
                    </button>
                </div>
            </div>

            <div className="max-w-3xl mx-auto px-4 py-6 space-y-5">
                {/* Search */}
                <div className="relative">
                    <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input 
                        value={search} 
                        onChange={e => setSearch(e.target.value)} 
                        placeholder="Search by product name or order ID..."
                        className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none font-medium placeholder-gray-400 shadow-sm" 
                    />
                </div>

                {/* Downloads List */}
                {loading ? (
                    <div className="space-y-4">
                        {[1, 2, 3].map(i => <div key={i} className="bg-white rounded-2xl h-32 animate-pulse border border-gray-100" />)}
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center shadow-sm">
                        <Cloud className="w-16 h-16 text-gray-200 mx-auto mb-4" />
                        <h3 className="text-lg font-black text-gray-900 mb-2">No digital downloads found</h3>
                        <p className="text-gray-400 text-sm">{search ? 'Try a different search term' : 'Your purchased digital products and credentials will appear here.'}</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {filtered.map((item, idx) => (
                            <DownloadCard key={item._id || idx} item={item} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
