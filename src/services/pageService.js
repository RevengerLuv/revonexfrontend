import api from './api';

// --- Dashboard Actions (Requires Auth) ---

// Get all pages for a specific store
export const getStorePages = async (storeId) => {
    try {
        const response = await api.get(`/api/pages/store/${storeId}`);
        return response.data?.data || [];
    } catch (error) {
        throw error.response?.data?.error || error.error || 'Failed to fetch pages';
    }
};

// Get a single page by ID
export const getPageById = async (pageId) => {
    try {
        const response = await api.get(`/api/pages/${pageId}`);
        return response.data?.data;
    } catch (error) {
        throw error.response?.data?.error || error.error || 'Failed to fetch page details';
    }
};

// Create a new page
export const createPage = async (pageData) => {
    try {
        const response = await api.post('/api/pages', pageData);
        return response.data?.data;
    } catch (error) {
        throw error.response?.data?.error || error.error || 'Failed to create page';
    }
};

// Update an existing page
export const updatePage = async (pageId, updateData) => {
    try {
        const response = await api.put(`/api/pages/${pageId}`, updateData);
        return response.data?.data;
    } catch (error) {
        throw error.response?.data?.error || error.error || 'Failed to update page';
    }
};

// Delete a page
export const deletePage = async (pageId) => {
    try {
        const response = await api.delete(`/api/pages/${pageId}`);
        return response.data;
    } catch (error) {
        throw error.response?.data?.error || error.error || 'Failed to delete page';
    }
};

// --- Storefront Actions (Public) ---

// Get a published page by store slug and page slug
export const getPublicPage = async (storeSlug, pageSlug) => {
    try {
        const response = await api.get(`/api/public/stores/${storeSlug}/pages/${pageSlug}`);
        return response.data?.data;
    } catch (error) {
        throw error.response?.data?.error || error.error || 'Page not found';
    }
};
