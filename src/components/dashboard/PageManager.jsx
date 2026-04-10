import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, ExternalLink, Globe, Search, MoreHorizontal } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { getStorePages, deletePage } from '../../services/pageService';
import PageEditor from './PageEditor';

const PageManager = ({ store }) => {
    const [pages, setPages] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [editingPageId, setEditingPageId] = useState(null);
    const [isCreating, setIsCreating] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        fetchPages();
    }, [store._id]);

    const fetchPages = async () => {
        setIsLoading(true);
        try {
            const data = await getStorePages(store._id);
            setPages(data);
        } catch (error) {
            toast.error('Failed to load pages');
        } finally {
            setIsLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this page? This action cannot be undone.')) return;
        try {
            await deletePage(id);
            toast.success('Page deleted');
            fetchPages();
        } catch (error) {
            toast.error('Failed to delete page');
        }
    };

    const handleCloseEditor = () => {
        setIsCreating(false);
        setEditingPageId(null);
        fetchPages(); // Refresh list
    };

    if (isCreating || editingPageId) {
        return (
            <PageEditor
                store={store}
                pageId={editingPageId}
                onClose={handleCloseEditor}
            />
        );
    }

    const filteredPages = pages.filter(p => p.title.toLowerCase().includes(searchQuery.toLowerCase()));

    return (
        <div className="p-4 md:p-6 max-w-6xl mx-auto">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                <h1 className="text-2xl font-bold text-white tracking-tight">Pages</h1>
                <button
                    onClick={() => setIsCreating(true)}
                    className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium text-sm transition-colors shadow-sm"
                >
                    Add page
                </button>
            </div>

            {/* Main Card */}
            <div className="bg-gray-900/80 border border-gray-800 rounded-xl shadow-sm overflow-hidden">

                {/* Toolbar */}
                <div className="p-4 border-b border-gray-800 flex gap-4 items-center">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search pages"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm text-white focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 transition-all placeholder-gray-500"
                        />
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-900/50 border-b border-gray-800">
                                <th className="px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Title</th>
                                <th className="px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Visibility</th>
                                <th className="px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Date created</th>
                                <th className="px-6 py-3 text-right text-xs font-semibold text-gray-400 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-800">
                            {isLoading ? (
                                <tr>
                                    <td colSpan="4" className="px-6 py-12 text-center text-gray-500 text-sm">Loading...</td>
                                </tr>
                            ) : filteredPages.length === 0 ? (
                                <tr>
                                    <td colSpan="4" className="px-6 py-16 text-center">
                                        <Globe className="w-12 h-12 mx-auto mb-4 text-gray-600" />
                                        <p className="text-base font-medium text-white mb-1">Add pages to your online store</p>
                                        <p className="text-sm text-gray-400 max-w-sm mx-auto mb-4">Write clear page titles and descriptions to improve your search engine optimization (SEO) and help customers find your website.</p>
                                        <button
                                            onClick={() => setIsCreating(true)}
                                            className="text-sm font-medium text-green-500 hover:text-green-400"
                                        >
                                            Add page
                                        </button>
                                    </td>
                                </tr>
                            ) : (
                                filteredPages.map((page) => (
                                    <tr key={page._id} className="hover:bg-gray-800/40 transition-colors group cursor-pointer" onClick={() => setEditingPageId(page._id)}>
                                        <td className="px-6 py-4">
                                            <div className="font-medium text-white group-hover:underline decoration-white/30 underline-offset-2">{page.title}</div>
                                            {page.isPublished ? null : <span className="inline-block mt-1 text-[10px] font-bold uppercase tracking-wider text-amber-500 bg-amber-500/10 px-1.5 py-0.5 rounded">Hidden</span>}
                                        </td>
                                        <td className="px-6 py-4">
                                            {page.isPublished ? (
                                                <span className="inline-flex items-center gap-1.5 text-sm text-gray-300">
                                                    <div className="w-2 h-2 rounded-full bg-green-500"></div> Visible
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1.5 text-sm text-gray-400">
                                                    <div className="w-2 h-2 rounded-full border-2 border-gray-500"></div> Hidden
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-400">
                                            {new Date(page.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                                        </td>
                                        <td className="px-6 py-4 flex items-center justify-end gap-3" onClick={e => e.stopPropagation()}>
                                            {page.isPublished && (
                                                <a
                                                    href={`https://revonex-backend.onrender.com/${store.storeSlug}/pages/${page.slug}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="text-gray-400 hover:text-white transition-colors p-1"
                                                    title="View on Online Store"
                                                >
                                                    <ExternalLink className="w-4 h-4" />
                                                </a>
                                            )}

                                            <button
                                                onClick={() => handleDelete(page._id)}
                                                className="text-gray-400 hover:text-red-400 transition-colors p-1"
                                                title="Delete page"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default PageManager;
