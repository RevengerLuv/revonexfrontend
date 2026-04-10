import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save, Loader2, Globe, Search } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { getPageById, createPage, updatePage } from '../../services/pageService';
import RichTextEditor from '../RichTextEditor';

const PageEditor = ({ store, pageId, onClose }) => {
    const [formData, setFormData] = useState({
        title: '',
        content: '',
        isPublished: true,
        themeTemplate: 'default',
        style: {
            backgroundColor: '',
            backgroundImage: '',
            padding: 'px-4 py-16'
        }
    });
    const [isLoading, setIsLoading] = useState(!!pageId);
    const [isSaving, setIsSaving] = useState(false);
    const [showSeoEdit, setShowSeoEdit] = useState(false);
    const [showStyleEdit, setShowStyleEdit] = useState(false);

    useEffect(() => {
        if (pageId) {
            loadPage();
        }
    }, [pageId]);

    const loadPage = async () => {
        try {
            const data = await getPageById(pageId);
            setFormData({
                title: data.title || '',
                content: data.content || '',
                isPublished: data.isPublished,
                themeTemplate: data.themeTemplate || 'default',
                style: data.style || {
                    backgroundColor: '',
                    backgroundImage: '',
                    padding: 'px-4 py-16'
                }
            });
        } catch (error) {
            toast.error('Failed to load page');
            onClose();
        } finally {
            setIsLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleStyleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            style: {
                ...prev.style,
                [name]: value
            }
        }));
    };

    const handleContentChange = (content) => {
        setFormData(prev => ({ ...prev, content }));
    };

    const handleSave = async () => {
        if (!formData.title.trim()) {
            return toast.error('Page title is required');
        }

        setIsSaving(true);
        try {
            // Explicitly pass all new fields to ensure they aren't stripped
            const payload = {
                title: formData.title,
                content: formData.content,
                isPublished: formData.isPublished,
                themeTemplate: formData.themeTemplate,
                style: formData.style
            };

            if (pageId) {
                await updatePage(pageId, payload);
                toast.success('Page updated');
            } else {
                await createPage({ ...payload, storeId: store._id });
                toast.success('Page created');
            }
            onClose();
        } catch (error) {
            toast.error(error.message || 'Failed to save page');
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center p-12">
                <Loader2 className="w-8 h-8 text-cyan-500 animate-spin" />
            </div>
        );
    }

    // Auto-generate a handle for the preview
    const generateHandle = (text) => {
        if (!text) return 'page-handle';
        return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    };

    return (
        <div className="p-4 max-w-5xl mx-auto">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                    <button
                        onClick={onClose}
                        className="p-2 -ml-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
                    >
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                    <h1 className="text-2xl font-bold text-white">
                        {pageId ? formData.title : 'Add page'}
                    </h1>
                </div>
                <button
                    onClick={handleSave}
                    disabled={isSaving}
                    className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium shadow-sm transition-colors disabled:opacity-50"
                >
                    {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                    {pageId ? 'Save' : 'Save'}
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Column */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Card 1: Title and Content */}
                    <div className="bg-gray-900/80 border border-gray-800 shadow-sm rounded-xl overflow-hidden">
                        <div className="p-5 space-y-5">
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-1">Title</label>
                                <input
                                    type="text"
                                    name="title"
                                    value={formData.title}
                                    onChange={handleChange}
                                    placeholder="e.g. Terms of Service, About Us"
                                    className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 transition-all font-medium"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-1">Content</label>
                                <div className="border border-gray-700 rounded-lg overflow-hidden focus-within:border-green-500 focus-within:ring-1 focus-within:ring-green-500 transition-all bg-gray-800">
                                    <RichTextEditor
                                        content={formData.content}
                                        onChange={handleContentChange}
                                        placeholder="Write your page content here..."
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Card 2: SEO Preview */}
                    <div className="bg-gray-900/80 border border-gray-800 shadow-sm rounded-xl overflow-hidden">
                        <div className="px-5 py-4 border-b border-gray-800 flex justify-between items-center">
                            <h2 className="text-base font-semibold text-white">Search engine listing preview</h2>
                            <button
                                onClick={() => setShowSeoEdit(!showSeoEdit)}
                                className="text-sm font-medium text-cyan-400 hover:text-cyan-300 transition-colors"
                            >
                                {showSeoEdit ? 'Hide SEO settings' : 'Edit website SEO'}
                            </button>
                        </div>

                        <div className="p-5">
                            {!showSeoEdit && (
                                <div className="mb-2">
                                    <div className="text-xl text-[#1a0dab] dark:text-[#8ab4f8] hover:underline cursor-pointer truncate">
                                        {formData.title || 'Page Title'} - {store?.storeName || 'My Store'}
                                    </div>
                                    <div className="text-sm text-[#006621] dark:text-[#81c995] truncate">
                                        https://revonex-backend.onrender.com/{store?.storeSlug}/pages/{generateHandle(formData.title)}
                                    </div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400 mt-1 line-clamp-2">
                                        {formData.content ? formData.content.replace(/<[^>]+>/g, '').substring(0, 160) : 'Add a description to see how this page might appear in a search engine listing.'}
                                    </div>
                                </div>
                            )}

                            {showSeoEdit && (
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-300 mb-1">Page title</label>
                                        <input type="text" value={formData.title} readOnly className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-gray-300 opacity-70" />
                                        <p className="text-xs text-gray-500 mt-1">Derived from the main page title.</p>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-300 mb-1">Description</label>
                                        <textarea rows={3} value={formData.content ? formData.content.replace(/<[^>]+>/g, '').substring(0, 160) : ''} readOnly className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-gray-300 opacity-70 resize-none"></textarea>
                                        <p className="text-xs text-gray-500 mt-1">Derived from the page content. Make sure to include important keywords.</p>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-300 mb-1">URL and handle</label>
                                        <div className="flex items-center">
                                            <span className="px-3 py-2 bg-gray-800 border border-r-0 border-gray-700 rounded-l-lg text-gray-400 text-sm whitespace-nowrap overflow-hidden text-ellipsis max-w-xs">
                                                https://revonex-backend.onrender.com/{store?.storeSlug}/pages/
                                            </span>
                                            <input type="text" value={generateHandle(formData.title)} readOnly className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-r-lg text-gray-300 opacity-70" />
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Right Column */}
                <div className="space-y-6">
                    {/* Card 3: Visibility */}
                    <div className="bg-gray-900/80 border border-gray-800 shadow-sm rounded-xl overflow-hidden">
                        <div className="px-5 py-4 border-b border-gray-800">
                            <h2 className="text-base font-semibold text-white">Visibility</h2>
                        </div>
                        <div className="p-5 space-y-4">
                            <label className="flex items-start gap-3 cursor-pointer group">
                                <div className="relative flex items-center h-5 mt-0.5">
                                    <input
                                        type="radio"
                                        name="visibility"
                                        checked={formData.isPublished === true}
                                        onChange={() => setFormData(prev => ({ ...prev, isPublished: true }))}
                                        className="w-4 h-4 text-green-500 bg-gray-800 border-gray-600 focus:ring-green-500 focus:ring-offset-gray-900 cursor-pointer"
                                    />
                                </div>
                                <div>
                                    <div className="text-sm font-medium text-white group-hover:text-green-400 transition-colors">Visible</div>
                                    <div className="text-xs text-gray-400 mt-0.5">The page will be visible on your online store.</div>
                                </div>
                            </label>

                            <label className="flex items-start gap-3 cursor-pointer group">
                                <div className="relative flex items-center h-5 mt-0.5">
                                    <input
                                        type="radio"
                                        name="visibility"
                                        checked={formData.isPublished === false}
                                        onChange={() => setFormData(prev => ({ ...prev, isPublished: false }))}
                                        className="w-4 h-4 text-green-500 bg-gray-800 border-gray-600 focus:ring-green-500 focus:ring-offset-gray-900 cursor-pointer"
                                    />
                                </div>
                                <div>
                                    <div className="text-sm font-medium text-white group-hover:text-amber-400 transition-colors">Hidden</div>
                                    <div className="text-xs text-gray-400 mt-0.5">The page will not be visible on your online store.</div>
                                </div>
                            </label>
                        </div>
                    </div>

                    {/* Card 4: Page Styling */}
                    <div className="bg-gray-900/80 border border-gray-800 shadow-sm rounded-xl overflow-hidden">
                        <div className="px-5 py-4 border-b border-gray-800">
                            <h2 className="text-base font-semibold text-white">Page styling</h2>
                        </div>
                        <div className="p-5 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-1">Background Color</label>
                                <div className="flex gap-2 items-center">
                                    <input
                                        type="color"
                                        name="backgroundColor"
                                        value={formData.style?.backgroundColor || '#000000'}
                                        onChange={handleStyleChange}
                                        className="h-8 w-8 rounded cursor-pointer bg-transparent border-0 p-0"
                                    />
                                    <input
                                        type="text"
                                        name="backgroundColor"
                                        value={formData.style?.backgroundColor}
                                        onChange={handleStyleChange}
                                        placeholder="e.g. #F3F4F6 or transparent"
                                        className="flex-1 px-3 py-1.5 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm outline-none focus:border-green-500 transition-all font-mono"
                                    />
                                </div>
                                <p className="text-xs text-gray-500 mt-1">Leave blank to use theme default.</p>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-1">Background Image URL</label>
                                <input
                                    type="url"
                                    name="backgroundImage"
                                    value={formData.style?.backgroundImage}
                                    onChange={handleStyleChange}
                                    placeholder="https://example.com/bg.jpg"
                                    className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm outline-none focus:border-green-500 transition-all"
                                />
                                {formData.style?.backgroundImage && (
                                    <div className="mt-2 text-xs text-green-400 flex items-center gap-1">
                                        <div className="w-2 h-2 rounded-full bg-green-500"></div> Background active
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Card 5: Online Store Theme Template */}
                    <div className="bg-gray-900/80 border border-gray-800 shadow-sm rounded-xl overflow-hidden">
                        <div className="px-5 py-4 border-b border-gray-800">
                            <h2 className="text-base font-semibold text-white">Online store</h2>
                        </div>
                        <div className="p-5">
                            <label className="block text-sm font-medium text-gray-300 mb-2">Theme template</label>
                            <div className="relative">
                                <select
                                    name="themeTemplate"
                                    value={formData.themeTemplate}
                                    onChange={handleChange}
                                    className="w-full px-3 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white outline-none focus:border-green-500 transition-all text-sm appearance-none cursor-pointer"
                                >
                                    <option value="default">Default Page</option>
                                    <option value="full-width">Full Width Banner</option>
                                    <option value="contact">Contact Formulation</option>
                                    <option value="about">About Splash</option>
                                </select>
                                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-400">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                                </div>
                            </div>
                            <p className="text-xs text-gray-500 mt-2 leading-relaxed">
                                Assign a template from your current theme to define how the page is displayed.
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom Actions */}
            <div className="flex justify-end mt-8 py-4 border-t border-gray-800">
                <button
                    onClick={handleSave}
                    disabled={isSaving}
                    className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium shadow-sm transition-colors disabled:opacity-50"
                >
                    {pageId ? 'Save' : 'Save'}
                </button>
            </div>
        </div>
    );
};

export default PageEditor;
