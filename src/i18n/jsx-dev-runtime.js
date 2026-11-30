import { jsxDEV as reactJsxDEV } from 'react/jsx-dev-runtime';
import { localizeProps } from './elementProps.js';

export { Fragment } from 'react/jsx-dev-runtime';
export const jsxDEV = (type, props, key, ...source) => reactJsxDEV(type, localizeProps(type, props), key, ...source);
