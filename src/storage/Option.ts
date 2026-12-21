import { isValidHost } from '../shared/host';

export const enum OptionName {
    Allowed = 'allowed',
    Silenced = 'silenced',
}

export interface OptionInterface {
    getList(): OptionList
    updateList(): void
    addItem(domain: string): void
    removeItem(domain: string): void
    isMember(domain: string): boolean
}

export type OptionItem = string;

export type OptionList = OptionItem[];

/**
 * Represents single userscript option
 */
export class Option implements OptionInterface {
    private list: OptionList;

    private readonly name: OptionName;

    updateList = () => {
        const stored = GM_getValue(this.name);
        this.list = typeof stored === 'string' && stored ? stored.split(',').filter(isValidHost) : [];
    };

    constructor(name: OptionName) {
        this.name = name;
        this.updateList();
    }

    private pushSelfToStorage = () => GM_setValue(this.name, this.list.join(','));

    getList = (): OptionList => this.list.slice();

    /**
     * Checks if given string is already stored
     * @param value arbitrary string value
     * @returns true if the value is in the list
     */
    isMember = (value: string): boolean => this.list.includes(value);

    /**
     * Pushes item to script storage and saves it to own list
     * @param item arbitrary string
     */
    addItem = (item: string) => {
        if (!isValidHost(item) || this.isMember(item)) {
            return;
        }
        this.list.push(item);
        this.pushSelfToStorage();
    };

    /**
     * Removes items from script storage and own list
     *
     * @param item arbitrary string
     */
    removeItem = (item: string) => {
        if (!this.isMember(item)) {
            return;
        }
        this.list = this.list.filter((domain) => domain !== item);
        this.pushSelfToStorage();
    };
}

export const optionsApi = {
    [OptionName.Allowed]: new Option(OptionName.Allowed),
    [OptionName.Silenced]: new Option(OptionName.Silenced),
};

/**
 * Shape of the options api, as consumed by the options page
 */
export type OptionsApi = typeof optionsApi;
