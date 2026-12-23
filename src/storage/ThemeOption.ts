import { StorageKey } from './storage-key';
import { parseTheme, Theme } from '../theme';

export interface ThemeOptionInterface {
    getStored(): Theme | null
    setStored(theme: Theme): void
}

/**
 * Represents the userscript's theme option.
 *
 * An empty value follows the operating system theme.
 */
class ThemeOption implements ThemeOptionInterface {
    /**
     * Reads the explicitly chosen theme, if there is one.
     *
     * @returns The stored theme, or null when the user follows the operating system.
     */
    getStored = (): Theme | null => parseTheme(GM_getValue(StorageKey.Theme));

    /**
     * Stores an explicit theme choice.
     *
     * @param theme Theme to persist.
     */
    setStored = (theme: Theme): void => {
        if (parseTheme(theme) !== null) {
            GM_setValue(StorageKey.Theme, theme);
        }
    };
}

export const themeOption = new ThemeOption();
