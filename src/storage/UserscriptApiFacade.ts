import { AlertControllerInterface } from '../ui/alert/AlertControllerInterface';
import { ISettingsDao } from './SettingsDao';
import { OptionName } from './storage-key';

export interface UserscriptApiFacadeInterface {
    originIsAllowed(origin?: string): boolean
    originIsSilenced(): boolean
    showAlert(origin: string, popupUrl: string): void
    getInstanceID(): string
    domain: string
}

/**
 * Pass only the operations the page script needs across the userscript boundary.
 * Keep the settings DAO and alert controller in the userscript context.
 *
 * @param settingsDao This document's settings.
 * @param alertController Notification handler.
 * @param domain Current host.
 * @returns API for the page script.
 */
export const createUserscriptApiFacade = (
    settingsDao: ISettingsDao,
    alertController: AlertControllerInterface,
    domain: string,
): UserscriptApiFacadeInterface => ({
    domain,
    originIsAllowed: (host = domain) => settingsDao.isMemberOf(OptionName.Allowed, host),
    originIsSilenced: () => settingsDao.isMemberOf(OptionName.Silenced, domain),
    showAlert(origin, popupUrl) {
        setTimeout(() => {
            alertController.createAlert(origin, popupUrl);
        });
    },
    getInstanceID: () => settingsDao.getInstanceID(),
});
