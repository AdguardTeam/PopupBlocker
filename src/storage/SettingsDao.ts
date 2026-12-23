import { getRandomStr, isInstanceId } from '../shared/random';
import { createOptions } from './Option';
import { OptionName, StorageKey } from './storage-key';

export interface ISettingsDao {
    /**
     * Returns true only when a new hostname was saved.
     */
    setListItem(listName: OptionName, domain: string): boolean

    /**
     * Reuses a valid stored ID or generates and saves one if missing or malformed.
     */
    getInstanceID(): string

    isMemberOf(listName: OptionName, value: string): boolean
}

export class SettingsDao implements ISettingsDao {
    private readonly options = createOptions();

    setListItem(listName: OptionName, domain: string): boolean {
        if (!this.options[listName].addItem(domain)) {
            return false;
        }
        this.flushPageCache();
        return true;
    }

    isMemberOf = (listName: OptionName, value: string) => this.options[listName].isMember(value);

    getInstanceID(): string {
        const stored = GM_getValue(StorageKey.InstanceId);
        if (isInstanceId(stored)) {
            return stored;
        }

        const instanceID = getRandomStr();
        GM_setValue(StorageKey.InstanceId, instanceID);
        this.flushPageCache();
        return instanceID;
    }

    /**
     * Force flush the current page cache.
     * This is an ugly solution for https://github.com/AdguardTeam/PopupBlocker/issues/131
     */
    private flushPageCache():void {
        const xhr = new window.XMLHttpRequest();
        xhr.open('GET', window.location.href, true);

        xhr.setRequestHeader('Pragma', 'no-cache');
        xhr.setRequestHeader('Expires', '-1');
        xhr.setRequestHeader('Cache-Control', 'no-cache');

        xhr.send();
    }
}
