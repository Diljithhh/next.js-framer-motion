import { parseFragment, type DefaultTreeAdapterMap } from 'parse5';

const tags = new Set(['p', 'br', 'hr', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'strong', 'b', 'em', 'i', 'u', 's', 'blockquote', 'ul', 'ol', 'li', 'pre', 'code', 'a', 'img']);
const blocked = new Set(['script', 'style', 'iframe', 'object', 'embed', 'template', 'svg', 'math']);
const escape = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

export function safeContentUrl(value: string, allowEmail = false): boolean {
  if (/[\s\u0000-\u001f\u007f\\]/.test(value)) return false;
  if (value.startsWith('/') && !value.startsWith('//')) return true;
  try {
    const url = new URL(value);
    return ['https:', 'http:', ...(allowEmail ? ['mailto:'] : [])].includes(url.protocol);
  } catch {
    return false;
  }
}

// Parse as HTML, then rebuild from a small allowlist. Never copy raw markup or attributes.
export function sanitizeBlogHtml(html: string): string {
  function render(node: DefaultTreeAdapterMap['childNode'], depth = 0): string {
    if (depth > 50) return '';
    if (node.nodeName === '#text') return escape((node as DefaultTreeAdapterMap['textNode']).value);
    if (!('tagName' in node)) return '';
    if (node.namespaceURI !== 'http://www.w3.org/1999/xhtml' || blocked.has(node.tagName)) return '';
    const children = node.childNodes.map(child => render(child, depth + 1)).join('');
    if (!tags.has(node.tagName)) return children;
    const attrs = new Map(node.attrs.map(attr => [attr.name, attr.value]));
    let attributes = '';
    if (node.tagName === 'a') {
      const href = attrs.get('href');
      if (href && safeContentUrl(href, true)) attributes += ` href="${escape(href)}" rel="noopener noreferrer"`;
    }
    if (node.tagName === 'img') {
      const src = attrs.get('src');
      if (!src || !safeContentUrl(src)) return '';
      attributes += ` src="${escape(src)}" alt="${escape(attrs.get('alt') || '')}" loading="lazy"`;
    }
    if (attrs.has('title')) attributes += ` title="${escape(attrs.get('title')!)}"`;
    if (['img', 'br', 'hr'].includes(node.tagName)) return `<${node.tagName}${attributes}>`;
    return `<${node.tagName}${attributes}>${children}</${node.tagName}>`;
  }
  return parseFragment(html).childNodes.map(node => render(node)).join('');
}

export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}
