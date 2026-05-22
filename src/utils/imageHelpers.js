// Detect environment and set API URL dynamically

const getApiUrl = () => {
    if (process.env.REACT_APP_API_URL) {
        return process.env.REACT_APP_API_URL;
    }
    return 'https://revonex-backend.onrender.com';
};



const API_URL = getApiUrl();
export const PLACEHOLDER_IMAGE = '/placeholder.svg';



// Helper function to extract image URL from GridFS object or string

export const getImageUrl = (imageData) => {

    if (!imageData) return PLACEHOLDER_IMAGE;



    // If it's already a string URL

    if (typeof imageData === 'string') {

        if (imageData === PLACEHOLDER_IMAGE || imageData.startsWith('/placeholder')) {
            return PLACEHOLDER_IMAGE;
        }

        if (imageData.startsWith('http')) return imageData;

        if (imageData.startsWith('blob:')) return imageData;

        if (imageData.startsWith('data:')) return imageData;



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



    return PLACEHOLDER_IMAGE;

};



// Helper for product images array

export const getProductImages = (images) => {

    if (!images || !Array.isArray(images)) return [PLACEHOLDER_IMAGE];



    if (images.length === 0) return [PLACEHOLDER_IMAGE];



    return images.map(img => getImageUrl(img));

};



export default { getImageUrl, getProductImages, PLACEHOLDER_IMAGE };

