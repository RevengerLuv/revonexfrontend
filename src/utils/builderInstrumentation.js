import { themeStructure } from '../theme/themeStructure';

const SECTION_SELECTOR = 'section, footer';

const inferSectionType = (element, fallback = {}) => {
  const tag = element.tagName?.toLowerCase();
  const signature = `${element.id || ''} ${element.className || ''} ${element.getAttribute('aria-label') || ''}`.toLowerCase();

  if (tag === 'footer' || signature.includes('footer')) {
    return { id: 'footer', type: 'footer' };
  }
  if (signature.includes('product') || element.id === 'products') {
    return { id: 'products', type: 'product-grid' };
  }
  if (signature.includes('feature') || signature.includes('info') || signature.includes('trust')) {
    return { id: 'features', type: 'features' };
  }
  if (signature.includes('about')) {
    return { id: 'about', type: 'about' };
  }
  if (signature.includes('banner') || signature.includes('promo')) {
    return { id: 'banner', type: 'banner' };
  }

  return {
    id: fallback.id || 'hero',
    type: fallback.type || 'hero'
  };
};

const px = (value) => {
  if (value === undefined || value === null || value === '') return '';
  return typeof value === 'number' ? `${value}px` : value;
};

const applyOverrideStyles = (element, override, isBuilder, isSelected) => {
  const settings = override?.settings || {};

  element.style.cursor = isBuilder ? 'pointer' : '';
  element.style.outline = isSelected
    ? '4px solid #a855f7'
    : isBuilder
      ? '1px dashed rgba(168, 85, 247, 0.35)'
      : '';
  element.style.outlineOffset = isBuilder ? '-4px' : '';
  element.style.opacity = override?.isVisible === false && isBuilder ? '0.45' : '';
  element.style.filter = override?.isVisible === false && isBuilder ? 'grayscale(1)' : '';
  element.style.display = override?.isVisible === false && !isBuilder ? 'none' : '';

  if (settings.backgroundColor) element.style.backgroundColor = settings.backgroundColor;
  if (settings.textColor) element.style.color = settings.textColor;
  if (settings.paddingY !== undefined) {
    element.style.paddingTop = px(settings.paddingY);
    element.style.paddingBottom = px(settings.paddingY);
  }
  if (settings.borderRadius !== undefined) {
    element.style.borderRadius = px(settings.borderRadius);
  }
};

export function getTemplateSectionSpecs(templateId) {
  return themeStructure[templateId] || themeStructure.modern || [];
}

export function instrumentBuilderSections(root, {
  templateId = 'modern',
  overrides = {},
  isBuilder = false,
  selectedSectionId = null
} = {}) {
  if (!root) return [];

  const specs = getTemplateSectionSpecs(templateId);
  const elements = Array.from(root.querySelectorAll(SECTION_SELECTOR))
    .filter(element => {
      const builderWrapper = element.closest('[data-builder-section]');
      return !builderWrapper || builderWrapper === element;
    });

  return elements.map((element, index) => {
    const existingId = element.getAttribute('data-builder-section');
    const fallbackSpec = specs[index] || {};
    const inferred = existingId
      ? { id: existingId, type: element.getAttribute('data-builder-type') || fallbackSpec.type || 'section' }
      : inferSectionType(element, fallbackSpec);
    const spec = {
      id: inferred.id || fallbackSpec.id || `section-${index + 1}`,
      type: inferred.type || fallbackSpec.type || 'section'
    };

    element.setAttribute('data-builder-section', spec.id);
    element.setAttribute('data-builder-type', spec.type);
    applyOverrideStyles(element, overrides?.[spec.id], isBuilder, selectedSectionId === spec.id);

    return spec;
  });
}
