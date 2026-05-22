import { themeStructure } from '../theme/themeStructure';
import { getImageUrl } from './imageHelpers';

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

const hasOwn = (object, key) => Object.prototype.hasOwnProperty.call(object || {}, key);

const setTextContent = (element, key, value) => {
  if (!element) return;

  const originalKey = `builderOriginal${key}`;
  if (!element.dataset[originalKey]) {
    element.dataset[originalKey] = element.textContent || '';
  }

  element.textContent = value === undefined || value === null
    ? element.dataset[originalKey]
    : String(value);
};

const setImageSource = (element, value) => {
  if (!element) return;

  if (!element.dataset.builderOriginalSrc) {
    element.dataset.builderOriginalSrc = element.getAttribute('src') || '';
  }

  element.setAttribute('src', value ? getImageUrl(value) : element.dataset.builderOriginalSrc);
};

const setSectionBackgroundImage = (element, value) => {
  if (!element) return;

  if (!element.dataset.builderOriginalBackgroundImage) {
    element.dataset.builderOriginalBackgroundImage = element.style.backgroundImage || '';
  }

  element.style.backgroundImage = value
    ? `url("${getImageUrl(value)}")`
    : element.dataset.builderOriginalBackgroundImage;
};

const fontWeightValue = (value) => {
  if (value === 'extra-bold') return '800';
  if (value === 'bold') return '700';
  if (value === 'medium') return '500';
  return value || '';
};

const findFirstGrid = (element) => {
  return Array.from(element.querySelectorAll('.grid')).find(grid => (
    grid.querySelector('article, [data-product-card], img')
  )) || element.querySelector('.grid');
};

const applyOverrideContent = (element, sectionType, override) => {
  const settings = override?.settings || {};
  const textTargets = element.querySelectorAll('h1, h2, h3, h4, h5, h6, p, span, a, button');

  if (settings.textColor) {
    textTargets.forEach(target => {
      target.style.color = settings.textColor;
    });
  }

  if (settings.fontWeight) {
    element.querySelectorAll('h1, h2, h3, h4, h5, h6').forEach(target => {
      target.style.fontWeight = fontWeightValue(settings.fontWeight);
    });
  }

  if (hasOwn(settings, 'title')) {
    const titleTarget = sectionType === 'hero'
      ? element.querySelector('h1, h2')
      : element.querySelector('h2, h1, h3');
    setTextContent(titleTarget, 'Title', settings.title);
  }

  if (hasOwn(settings, 'subtitle') || hasOwn(settings, 'description')) {
    const subtitleValue = hasOwn(settings, 'subtitle') ? settings.subtitle : settings.description;
    setTextContent(element.querySelector('p'), 'Subtitle', subtitleValue);
  }

  if (sectionType === 'hero' && hasOwn(settings, 'buttonText')) {
    setTextContent(element.querySelector('a[href], button'), 'ButtonText', settings.buttonText);
  }

  if (sectionType === 'hero' && hasOwn(settings, 'backgroundImage')) {
    const heroImage = element.querySelector('img');
    if (heroImage) {
      setImageSource(heroImage, settings.backgroundImage);
    } else {
      setSectionBackgroundImage(element, settings.backgroundImage);
    }
  }

  if (sectionType === 'product-grid' && hasOwn(settings, 'columns')) {
    const columns = Math.max(1, Math.min(6, Number(settings.columns) || 1));
    const grid = findFirstGrid(element);
    if (grid) {
      grid.style.gridTemplateColumns = `repeat(${columns}, minmax(0, 1fr))`;
    }
  }

  if (sectionType === 'footer' && hasOwn(settings, 'copyright')) {
    setTextContent(element.querySelector('p'), 'Copyright', settings.copyright);
  }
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
    applyOverrideContent(element, spec.type, overrides?.[spec.id]);

    return spec;
  });
}
