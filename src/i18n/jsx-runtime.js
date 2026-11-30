import { jsx as reactJsx, jsxs as reactJsxs } from 'react/jsx-runtime';
import { localizeProps } from './elementProps.js';

export { Fragment } from 'react/jsx-runtime';
export const jsx = (type, props, key) => reactJsx(type, localizeProps(type, props), key);
export const jsxs = (type, props, key) => reactJsxs(type, localizeProps(type, props), key);
