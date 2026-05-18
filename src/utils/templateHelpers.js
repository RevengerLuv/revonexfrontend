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

export const getBuilderTemplateSettings = (props = {}, defaults = {}) => {
    const store = props.store || {};
    const overrides = props.overrides || {};
    const hero = getSectionSettings(defaults.hero || {}, overrides, 'hero');
    const products = getSectionSettings(defaults.products || {}, overrides, 'products');
    const footer = getSectionSettings(defaults.footer || {}, overrides, 'footer');

    const heroSubtitle = hero.subtitle !== undefined
        ? hero.subtitle
        : hero.description;

    return {
        hero,
        products,
        footer,
        heroTitle: hero.title || store.heroTitle || defaults.heroTitle || store.storeName || store.name || '',
        heroSubtitle: heroSubtitle || store.description || store.shortDescription || defaults.heroSubtitle || '',
        heroButtonText: hero.buttonText || defaults.heroButtonText || 'Shop Now',
        heroImageSource: hero.backgroundImage || store.banner || store.logo,
        productsTitle: products.title || defaults.productsTitle || 'Products',
        footerCopyright: footer.copyright || defaults.footerCopyright || ''
    };
};
