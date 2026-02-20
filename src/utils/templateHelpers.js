/**
 * Universal helper to resolve section settings by merging store defaults with builder overrides.
 * @param {Object} storeSection - The default settings from the store model.
 * @param {Object} overrides - The overrides object from the builder.
 * @param {string} sectionKey - The key for the section (e.g., 'hero', 'products').
 * @returns {Object} - Merged settings.
 */
export const getSectionSettings = (storeSection, overrides, sectionKey) => {
    return {
        ...storeSection,
        ...(overrides?.[sectionKey]?.settings || {})
    };
};
