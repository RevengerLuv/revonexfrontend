import api from './api';

export const getProductsByStore = async (storeId) => {
    try {
        const response = await api.get(`/api/products/store/${storeId}`);
        return response.data.data || [];
    } catch (error) {
        console.error('Error fetching products:', error);
        throw error;
    }
};

export const deleteProduct = async (productId) => {
    try {
        const response = await api.delete(`/api/products/${productId}`);
        return response.data;
    } catch (error) {
        console.error('Error deleting product:', error);
        throw error;
    }
};

export const updateProduct = async (productId, productData) => {
    try {
        // If productData is not FormData, it might need to be if images are involved
        // But for simple updates, JSON is fine. The controller handles both.
        const response = await api.put(`/api/products/${productId}`, productData);
        return response.data;
    } catch (error) {
        console.error('Error updating product:', error);
        throw error;
    }
};

export const getProductById = async (productId) => {
    try {
        const response = await api.get(`/api/products/${productId}`);
        return response.data.data;
    } catch (error) {
        console.error('Error fetching product:', error);
        throw error;
    }
};

export const exportProducts = (products) => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(products, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "products_export.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
};
