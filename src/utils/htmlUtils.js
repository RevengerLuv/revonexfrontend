export const stripHtmlToText = (value = '') => {
  if (!value) return '';

  const withoutUnsafeBlocks = String(value)
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');

  const decodeWithBrowser = (text) => {
    if (typeof document === 'undefined') return text;
    const textarea = document.createElement('textarea');
    textarea.innerHTML = text;
    return textarea.value;
  };

  return decodeWithBrowser(withoutUnsafeBlocks)
    .replace(/\u00a0|&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
};

export const productCardSummary = (product = {}, maxLength = 100) => {
  const source = product.shortDescription || product.description || '';
  const text = stripHtmlToText(source);
  return text.length > maxLength ? `${text.slice(0, maxLength).trim()}...` : text;
};

export const sanitizeHtml = (html = '') => {
  if (!html) return '';

  const wrapper = typeof document !== 'undefined'
    ? document.createElement('div')
    : null;

  if (!wrapper) {
    return String(html)
      .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
      .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, '')
      .replace(/\son\w+="[^"]*"/gi, '')
      .replace(/\son\w+='[^']*'/gi, '')
      .replace(/javascript:/gi, '');
  }

  wrapper.innerHTML = html;
  wrapper.querySelectorAll('script, style, iframe, object, embed, link, meta').forEach(node => node.remove());
  wrapper.querySelectorAll('*').forEach(node => {
    [...node.attributes].forEach(attr => {
      const name = attr.name.toLowerCase();
      const value = attr.value || '';
      if (name.startsWith('on') || name === 'draggable' || /javascript:/i.test(value)) {
        node.removeAttribute(attr.name);
      }
    });
  });

  return wrapper.innerHTML;
};
