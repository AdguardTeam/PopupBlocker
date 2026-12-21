import { arrayIncludes } from '../shared/protected-api';
import { createOptions } from '../storage/Option';
import { themeOption } from '../storage/ThemeOption';
import {
    OPTIONS_API_PROP,
    OPTIONS_PAGE_URL,
    OPTIONS_PAGE_URL_ALIAS,
    OPTIONS_PAGE_URL_ROOT,
    THEME_OPTION_PROP,
} from '../shared';

/**
 * Appends and removes script tag with a given content
 * @param text script tag content
 */
export const appendScript = (text: string): void => {
    const script = document.createElement('script');

    script.textContent = text;
    const el = document.body || document.head || document.documentElement;
    el.appendChild(script);
    el.removeChild(script);
};

/**
 * Checks if current page is own options page
 *
 * @param context global context
 * @returns true if the page is the options page
 */
export function isOptionsPage(context: Window & typeof globalThis): boolean {
    const {
        href, protocol, hostname, pathname,
    } = context.location;
    if (arrayIncludes([OPTIONS_PAGE_URL, OPTIONS_PAGE_URL_ALIAS, OPTIONS_PAGE_URL_ROOT], href)) {
        return true;
    }

    return DEBUG
        && (protocol === 'http:' || protocol === 'https:')
        && (hostname === 'localhost' || hostname === '127.0.0.1')
        && pathname.endsWith('/options.html');
}

/**
 * Exposes options api on options page.
 *
 * @param context global context
 */
export function exposeStorage(context: Window & typeof globalThis) {
    context[OPTIONS_API_PROP] = {
        ...createOptions(),
        [THEME_OPTION_PROP]: themeOption,
    };
}
