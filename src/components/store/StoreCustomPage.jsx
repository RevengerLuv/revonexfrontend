import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getPublicPage } from '../../services/pageService';
import { Loader2 } from 'lucide-react';
import { getStoreUrl } from '../../utils/subdomain';

const StoreCustomPage = ({ storeSlug: propSlug, pageSlug: propPageSlug }) => {
    const { slug: pathSlug, pageSlug: routePageSlug } = useParams();
    const navigate = useNavigate();

    const [pageData, setPageData] = useState(null);
    const [storeData, setStoreData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    const slugToUse = propSlug || pathSlug;
    const pageSlug = propPageSlug || routePageSlug;

    useEffect(() => {
        const fetchPage = async () => {
            try {
                setIsLoading(true);
                if (!slugToUse || !pageSlug) {
                    throw new Error('Invalid URL parameters');
                }

                const data = await getPublicPage(slugToUse, pageSlug);
                setPageData(data.page);
                setStoreData(data.store);

                // Update document title
                if (data.page?.title && data.store?.storeName) {
                    document.title = `${data.page.title} | ${data.store.storeName}`;
                }
            } catch (err) {
                console.error('Error fetching custom page:', err);
                setError(err.message || 'Page not found');
            } finally {
                setIsLoading(false);
            }
        };

        fetchPage();
    }, [slugToUse, pageSlug]);

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
                <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />
            </div>
        );
    }

    if (error || !pageData || !storeData) {
        return (
            <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
                <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent mb-4">
                    404 - Page Not Found
                </h1>
                <p className="text-gray-600 mb-8 max-w-md text-center">
                    The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.
                </p>
                <button
                    onClick={() => navigate(slugToUse ? `/${slugToUse}` : '/')}
                    className="px-6 py-3 bg-blue-600 text-white rounded-xl shadow-lg hover:bg-blue-700 transition"
                >
                    Return to Store
                </button>
            </div>
        );
    }

    // Use the store's primary color if available
    const primaryColor = storeData?.theme?.primaryColor || '#3B82F6';
    const pageStyle = pageData?.style || {};
    const themeTemplate = pageData?.themeTemplate || 'default';

    // Build outer wrapper styles based on Page editor settings
    const wrapperStyle = {
        minHeight: '100vh',
        backgroundColor: pageStyle.backgroundColor || undefined,
        backgroundImage: pageStyle.backgroundImage ? `url(${pageStyle.backgroundImage})` : undefined,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
    };

    return (
        <div style={wrapperStyle} className="w-full flex flex-col items-center">

            {/* Dynamic Container based on Theme Template */}
            <div className={`w-full ${themeTemplate === 'full-width' ? 'max-w-none px-0' : 'max-w-5xl px-4'} pt-24 pb-16`}>

                {themeTemplate === 'contact' ? (
                    // Special Contact Layout
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start bg-white dark:bg-gray-800 shadow-2xl rounded-3xl overflow-hidden border border-gray-100 dark:border-gray-700">
                        <div className="p-8 md:p-14 bg-gray-50 dark:bg-gray-900 h-full flex flex-col justify-center">
                            <h1 className="text-4xl md:text-5xl font-black text-gray-900 dark:text-white mb-6">
                                {pageData.title}
                            </h1>
                            <div
                                className="prose prose-lg dark:prose-invert text-gray-700 dark:text-gray-300"
                                dangerouslySetInnerHTML={{ __html: pageData.content }}
                            />
                        </div>
                        <div className="p-8 md:p-14">
                            <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); alert("Contact form submitted!"); }}>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Name</label>
                                    <input type="text" className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 focus:ring-2 focus:ring-blue-500 outline-none transition-all dark:text-white" placeholder="John Doe" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Email</label>
                                    <input type="email" className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 focus:ring-2 focus:ring-blue-500 outline-none transition-all dark:text-white" placeholder="john@example.com" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Message</label>
                                    <textarea rows={5} className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 focus:ring-2 focus:ring-blue-500 outline-none transition-all resize-none dark:text-white" placeholder="How can we help?"></textarea>
                                </div>
                                <button type="button" style={{ backgroundColor: primaryColor }} className="w-full py-4 text-white font-bold rounded-xl shadow-lg hover:opacity-90 transition-opacity">
                                    Send Message
                                </button>
                            </form>
                        </div>
                    </div>
                ) : themeTemplate === 'about' ? (
                    // Super clean 'About' splash text layout
                    <div className="max-w-3xl mx-auto text-center py-12">
                        <h1 className="text-5xl md:text-7xl font-black text-gray-900 dark:text-white mb-10 tracking-tight">
                            {pageData.title}
                        </h1>
                        <div
                            className="prose prose-xl md:prose-2xl dark:prose-invert mx-auto text-gray-600 dark:text-gray-300 font-medium leading-relaxed"
                            dangerouslySetInnerHTML={{ __html: pageData.content }}
                        />
                    </div>
                ) : (
                    // Default or Full-Width Layout
                    <div className={`${themeTemplate === 'full-width' ? 'bg-transparent border-none shadow-none' : 'bg-white dark:bg-gray-800 shadow-xl rounded-2xl border border-gray-100 dark:border-gray-700'} overflow-hidden`}>
                        {themeTemplate !== 'full-width' && (
                            <div className="h-2 w-full" style={{ backgroundColor: primaryColor }}></div>
                        )}
                        <div className={`${themeTemplate === 'full-width' ? 'p-0' : 'p-8 md:p-12'}`}>
                            {themeTemplate !== 'full-width' && (
                                <div className="flex items-center justify-between mb-8 pb-8 border-b border-gray-100 dark:border-gray-700">
                                    <button
                                        onClick={() => navigate(slugToUse ? `/${slugToUse}` : '/')}
                                        className="group flex items-center gap-3"
                                    >
                                        {storeData.logo ? (
                                            <img
                                                src={storeData.logo}
                                                alt={storeData.storeName}
                                                className="w-12 h-12 object-contain rounded-lg group-hover:scale-105 transition-transform"
                                            />
                                        ) : (
                                            <div
                                                className="w-12 h-12 rounded-lg flex items-center justify-center text-white font-bold text-xl group-hover:scale-105 transition-transform shadow-md"
                                                style={{ backgroundColor: primaryColor }}
                                            >
                                                {storeData.storeName.charAt(0).toUpperCase()}
                                            </div>
                                        )}
                                        <div className="text-left">
                                            <div className="font-bold text-gray-900 dark:text-white group-hover:opacity-80 transition-opacity">
                                                {storeData.storeName}
                                            </div>
                                            <div className="text-xs text-gray-400 group-hover:text-blue-500 transition-colors">
                                                ← Back to store
                                            </div>
                                        </div>
                                    </button>
                                </div>
                            )}

                            {themeTemplate !== 'full-width' && (
                                <h1 className="text-3xl md:text-4xl font-black text-gray-900 dark:text-white mb-8">
                                    {pageData.title}
                                </h1>
                            )}

                            <div
                                className={`prose dark:prose-invert max-w-none text-gray-800 dark:text-gray-200 ${themeTemplate === 'full-width' ? 'prose-xl' : 'prose-lg'}`}
                                dangerouslySetInnerHTML={{ __html: pageData.content }}
                            />
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default StoreCustomPage;
