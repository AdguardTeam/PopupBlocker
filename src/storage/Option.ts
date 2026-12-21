import { isValidHost } from '../shared/host';
import { OptionName } from './storage-key';

export type OptionItem = string;

export type OptionList = OptionItem[];

export interface OptionInterface {
    getList(): OptionList

    /**
     * Saves a new hostname and returns false for invalid or duplicate entries.
     */
    addItem(hostname: string): boolean

    removeItem(hostname: string): void
    isMember(hostname: string): boolean
}

/**
 * Keep the storage key and list private even when the options page receives the API.
 *
 * @param name List to load from GM storage.
 * @returns Operations on this document's copy of the list.
 */
export const createOption = (name: OptionName): OptionInterface => {
    const stored = GM_getValue(name);
    let list = typeof stored === 'string' && stored ? stored.split(',').filter(isValidHost) : [];
    const save = () => GM_setValue(name, list.join(','));
    const isMember = (hostname: string) => list.includes(hostname);

    return {
        getList: () => list.slice(),
        isMember,
        addItem(hostname) {
            if (!isValidHost(hostname) || isMember(hostname)) {
                return false;
            }
            list.push(hostname);
            save();
            return true;
        },
        removeItem(hostname) {
            if (isMember(hostname)) {
                list = list.filter((item) => item !== hostname);
                save();
            }
        },
    };
};

export const createOptions = () => ({
    [OptionName.Allowed]: createOption(OptionName.Allowed),
    [OptionName.Silenced]: createOption(OptionName.Silenced),
});

export type OptionsApi = ReturnType<typeof createOptions>;
