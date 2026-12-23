import { isValidHost } from '../shared/host';
import {
    arrayFilter,
    arrayIncludes,
    arrayJoin,
    arrayPush,
    arraySlice,
    stringSplit,
} from '../shared/protected-api';
import { OptionName } from './storage-key';

export type OptionItem = string;

export type OptionList = OptionItem[];

export interface OptionInterface {
    getList(): OptionList

    /**
     * Saves a new hostname and returns false for invalid or duplicate entries.
     */
    addItem(hostname: string): boolean

    /**
     * Removes a saved hostname from the list and storage.
     *
     * @param hostname Hostname to remove.
     */
    removeItem(hostname: string): void

    /**
     * Checks whether this list contains the exact hostname.
     *
     * @param hostname Hostname of the current site or popup destination.
     * @returns Whether the hostname is listed.
     */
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
    let list = typeof stored === 'string' && stored
        ? arrayFilter<string>(stringSplit(stored, ','), isValidHost)
        : [];
    const save = () => GM_setValue(name, arrayJoin(list, ','));
    const isMember = (hostname: string) => arrayIncludes(list, hostname);

    return {
        getList: () => arraySlice(list),
        isMember,
        addItem(hostname) {
            if (!isValidHost(hostname) || isMember(hostname)) {
                return false;
            }
            arrayPush(list, hostname);
            save();
            return true;
        },
        removeItem(hostname) {
            if (isMember(hostname)) {
                list = arrayFilter(list, (item) => item !== hostname);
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
