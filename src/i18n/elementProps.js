import { Fragment } from 'react';
import { getLanguage } from './language.js';
import { translateUrdu } from './translate.js';

const readableAttributes = ['alt', 'aria-label', 'aria-description', 'placeholder', 'title'];

function translatedChild(value) {
  if (typeof value !== 'string') return value;
  const localized = translateUrdu(value);
  return localized === value ? value : value.match(/^\s*/)[0] + localized + value.match(/\s*$/)[0];
}

function translateChildren(children) {
  if (!Array.isArray(children)) return translatedChild(children);
  // React splits copy containing inline expressions into adjacent text and number children.
  const result = [];
  for (let i = 0; i < children.length;) {
    if (!['string', 'number'].includes(typeof children[i])) {
      result.push(children[i]);
      i++;
      continue;
    }
    let end = i + 1;
    while (end < children.length && ['string', 'number'].includes(typeof children[end])) end++;
    const run = children.slice(i, end);
    const joined = run.join('');
    const translated = translatedChild(joined);
    if (translated !== joined && run.length > 1) {
      result.push(translated);
      // Preserve the static child count expected by the React JSX development runtime.
      for (let j = 1; j < run.length; j++) result.push(null);
    } else {
      result.push(...run.map(translatedChild));
    }
    i = end;
  }
  return result;
}

export function localizeProps(type, props) {
  if (getLanguage() !== 'ur' || (typeof type !== 'string' && type !== Fragment) || !props) return props;
  const next = { ...props };
  if (!['textarea', 'style', 'script'].includes(type)) {
    if (type === 'option' && next.value == null && typeof next.children === 'string') next.value = next.children;
    if ('children' in next) next.children = translateChildren(next.children);
  }
  for (const attribute of readableAttributes) {
    if (typeof next[attribute] === 'string') next[attribute] = translateUrdu(next[attribute]);
  }
  return next;
}
