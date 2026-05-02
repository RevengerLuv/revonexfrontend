/**
 * injectSectionIds(jsxCode)
 * 
 * Parses JSX source and injects data-section-id attributes into top-level
 * section elements based on common naming patterns (hero, products, footer, etc.).
 * Uses regex-based string transformation — no AST parser required.
 */

// Common section identifiers found in Revonex templates
const SECTION_PATTERNS = [
  // className-based patterns (most common in templates)
  { regex: /className\s*=\s*{?\s*["'`][^"'`]*\b(hero)\b[^"'`]*["'`]\s*}?/gi, id: 'hero' },
  { regex: /className\s*=\s*{?\s*["'`][^"'`]*\b(nav(?:bar|igation)?)\b[^"'`]*["'`]\s*}?/gi, id: 'navbar' },
  { regex: /className\s*=\s*{?\s*["'`][^"'`]*\b(header)\b[^"'`]*["'`]\s*}?/gi, id: 'header' },
  { regex: /className\s*=\s*{?\s*["'`][^"'`]*\b(product[s]?(?:-grid|-section|-list)?)\b[^"'`]*["'`]\s*}?/gi, id: 'products' },
  { regex: /className\s*=\s*{?\s*["'`][^"'`]*\b(categories|category)\b[^"'`]*["'`]\s*}?/gi, id: 'categories' },
  { regex: /className\s*=\s*{?\s*["'`][^"'`]*\b(testimonial[s]?)\b[^"'`]*["'`]\s*}?/gi, id: 'testimonials' },
  { regex: /className\s*=\s*{?\s*["'`][^"'`]*\b(footer)\b[^"'`]*["'`]\s*}?/gi, id: 'footer' },
  { regex: /className\s*=\s*{?\s*["'`][^"'`]*\b(feature[s]?)\b[^"'`]*["'`]\s*}?/gi, id: 'features' },
  { regex: /className\s*=\s*{?\s*["'`][^"'`]*\b(faq)\b[^"'`]*["'`]\s*}?/gi, id: 'faq' },
  { regex: /className\s*=\s*{?\s*["'`][^"'`]*\b(newsletter|subscribe)\b[^"'`]*["'`]\s*}?/gi, id: 'newsletter' },
  { regex: /className\s*=\s*{?\s*["'`][^"'`]*\b(banner|promo)\b[^"'`]*["'`]\s*}?/gi, id: 'banner' },
  { regex: /className\s*=\s*{?\s*["'`][^"'`]*\b(about)\b[^"'`]*["'`]\s*}?/gi, id: 'about' },
  { regex: /className\s*=\s*{?\s*["'`][^"'`]*\b(contact)\b[^"'`]*["'`]\s*}?/gi, id: 'contact' },
  { regex: /className\s*=\s*{?\s*["'`][^"'`]*\b(gallery)\b[^"'`]*["'`]\s*}?/gi, id: 'gallery' },
  { regex: /className\s*=\s*{?\s*["'`][^"'`]*\b(cart|checkout)\b[^"'`]*["'`]\s*}?/gi, id: 'cart' },
  { regex: /className\s*=\s*{?\s*["'`][^"'`]*\b(search)\b[^"'`]*["'`]\s*}?/gi, id: 'search' },
  { regex: /className\s*=\s*{?\s*["'`][^"'`]*\b(trending|popular|best-seller)\b[^"'`]*["'`]\s*}?/gi, id: 'trending' },

  // Comment-based patterns (templates often have section comments)
  { regex: /\{\/\*\s*(?:=+)?\s*(hero)\s*(?:section)?\s*(?:=+)?\s*\*\/\}/gi, id: 'hero', comment: true },
  { regex: /\{\/\*\s*(?:=+)?\s*(product[s]?)\s*(?:section|grid)?\s*(?:=+)?\s*\*\/\}/gi, id: 'products', comment: true },
  { regex: /\{\/\*\s*(?:=+)?\s*(footer)\s*(?:section)?\s*(?:=+)?\s*\*\/\}/gi, id: 'footer', comment: true },
  { regex: /\{\/\*\s*(?:=+)?\s*(nav(?:bar|igation)?)\s*(?:section)?\s*(?:=+)?\s*\*\/\}/gi, id: 'navbar', comment: true },
  { regex: /\{\/\*\s*(?:=+)?\s*(testimonial[s]?)\s*(?:section)?\s*(?:=+)?\s*\*\/\}/gi, id: 'testimonials', comment: true },
  { regex: /\{\/\*\s*(?:=+)?\s*(feature[s]?)\s*(?:section)?\s*(?:=+)?\s*\*\/\}/gi, id: 'features', comment: true },
];

/**
 * Find the opening tag that contains the matched className and inject data-section-id.
 * Works by finding the className match position, then searching backward for the
 * opening < of the element, and inserting the attribute after the tag name.
 */
function injectAttrIntoTag(code, matchIndex, sectionId) {
  // Find the opening < before this className
  let openBracket = matchIndex;
  while (openBracket > 0 && code[openBracket] !== '<') {
    openBracket--;
  }

  // Find the tag name end (first space or >)
  let tagNameEnd = openBracket + 1;
  while (tagNameEnd < code.length && code[tagNameEnd] !== ' ' && code[tagNameEnd] !== '>' && code[tagNameEnd] !== '\n') {
    tagNameEnd++;
  }

  // Check if data-section-id already exists in this tag
  const tagEnd = code.indexOf('>', openBracket);
  const tagContent = code.substring(openBracket, tagEnd);
  if (tagContent.includes('data-section-id')) {
    return code; // Already has it
  }

  // Insert data-section-id after tag name
  const attr = ` data-section-id="${sectionId}"`;
  return code.substring(0, tagNameEnd) + attr + code.substring(tagNameEnd);
}

/**
 * Inject data-section-id attributes into JSX code for section detection.
 * 
 * @param {string} jsxCode - Raw JSX template code
 * @returns {string} - Modified JSX with data-section-id attributes injected
 */
export function injectSectionIds(jsxCode) {
  if (!jsxCode || typeof jsxCode !== 'string') return jsxCode;

  let result = jsxCode;
  const injectedSections = new Set();

  for (const pattern of SECTION_PATTERNS) {
    if (pattern.comment) continue; // Skip comment patterns for injection

    // Reset regex lastIndex
    pattern.regex.lastIndex = 0;

    let match;
    while ((match = pattern.regex.exec(result)) !== null) {
      // Only inject once per section ID
      if (injectedSections.has(pattern.id)) break;

      const matchIndex = match.index;
      const newResult = injectAttrIntoTag(result, matchIndex, pattern.id);

      if (newResult !== result) {
        result = newResult;
        injectedSections.add(pattern.id);
        // Reset regex since string changed
        pattern.regex.lastIndex = 0;
        break; // One injection per pattern
      }
    }
  }

  return result;
}

/**
 * Extract section IDs that exist in the given JSX code.
 * Useful for building a section list in the UI.
 * 
 * @param {string} jsxCode - JSX code to analyze
 * @returns {string[]} - Array of detected section IDs
 */
export function detectSections(jsxCode) {
  if (!jsxCode) return [];

  const detected = new Set();

  for (const pattern of SECTION_PATTERNS) {
    pattern.regex.lastIndex = 0;
    if (pattern.regex.test(jsxCode)) {
      detected.add(pattern.id);
    }
    pattern.regex.lastIndex = 0; // Reset for reuse
  }

  return [...detected];
}

export default injectSectionIds;
