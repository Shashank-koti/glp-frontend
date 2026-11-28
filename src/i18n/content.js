import english from './locales/en.json';
import i18n from './config';

const normalize = text => text.trim().replace(/\s+/g, ' ').toLowerCase();
const sourceKeys = new Map();

function indexSource(object, prefix = '') {
  for (const [name, value] of Object.entries(object)) {
    const key = prefix ? `${prefix}.${name}` : name;
    if (typeof value === 'string') {
      if (!sourceKeys.has(normalize(value))) sourceKeys.set(normalize(value), key);
    } else {
      indexSource(value, key);
    }
  }
}
indexSource(english);

// Match the English source, so edited database copy cannot inherit a stale translation.
export function translateContent(t, source) {
  if (typeof source !== 'string' || !source || i18n.resolvedLanguage === 'en') return source;
  const key = sourceKeys.get(normalize(source));
  if (key) return t(key, { defaultValue: source });
  // Preserve paragraph boundaries and legacy markup exactly as the caller supplied them.
  const parts = source.split(/(\r?\n|<[^>]+>)/);
  if (parts.length === 1) return source;
  return parts.map((part, i) => {
    if (i % 2 || !part.trim()) return part;
    const partKey = sourceKeys.get(normalize(part));
    return partKey ? part.replace(part.trim(), () => t(partKey)) : part;
  }).join('');
}

export function localizedField(t, record, field) {
  if (!record) return undefined;
  const value = record.translations?.[i18n.resolvedLanguage]?.[field];
  return typeof value === 'string' && value.trim() && i18n.resolvedLanguage !== 'en'
    ? value : translateContent(t, record[field]);
}
