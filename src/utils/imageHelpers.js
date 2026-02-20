// Detect environment and set API URL dynamically

const getApiUrl = () => {

    // If we're in a browser environment

    if (typeof window !== 'undefined') {

        const hostname = window.location.hostname;



        // If local development (localhost or 127.0.0.1)

        if (hostname === 'localhost' || hostname === '127.0.0.1') {
            return 'https://revonex-backend.onrender.com';

        }



        // If connecting to production backend (revonex-backend.onrender.com)

        // OR if we are on the main domain/subdomain

        return 'https://revonex-backend.onrender.com';

    }

    return 'https://revonex-backend.onrender.com';

};



const API_URL = getApiUrl();



// Helper function to extract image URL from GridFS object or string

export const getImageUrl = (imageData) => {

    if (!imageData) return '/placeholder.png';



    // If it's already a string URL

    if (typeof imageData === 'string') {

        if (imageData.startsWith('https')) return imageData;

        if (imageData.startsWith('blob:')) return imageData;



        // If it starts with /api or /uploads, prepend API_URL

        if (imageData.startsWith('/api') || imageData.startsWith('/uploads')) {

            return `${API_URL}${imageData}`;

        }



        // Assume it's a filename in uploads folder

        return `${API_URL}/uploads/${imageData}`;

    }



    // If it's a GridFS object with url property

    if (imageData.url && typeof imageData.url === 'string') {

        return getImageUrl(imageData.url);

    }



    // If it's an object with fileId (GridFS), construct URL

    if (imageData.fileId) {

        return `${API_URL}/api/files/${imageData.fileId}`;

    }



    return '/placeholder.png';

};



// Helper for product images array

export const getProductImages = (images) => {

    if (!images || !Array.isArray(images)) return ['/placeholder.png'];



    if (images.length === 0) return ['/placeholder.png'];



    return images.map(img => getImageUrl(img));

};



export default { getImageUrl, getProductImages };

