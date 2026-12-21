import { isValidHost } from '../../../shared/host';
import { execRegExp } from '../../../shared/protected-api';
import { translator } from '../../../i18n/translator';

// Manual entries require nonempty labels of up to 63 characters and an alphabetic suffix.
// Hosts saved from notifications may also be local names or IP addresses.
const MANUAL_DOMAIN = /^(?:[a-z0-9_](?:[a-z0-9_-]{0,61}[a-z0-9_])?\.)+[a-z]{2,63}\.?$/;

export const isValidDomain = (domain: string): boolean => isValidHost(domain) && !!execRegExp(MANUAL_DOMAIN, domain);

export const getOwnScriptManagerName = (manager: string) => {
    const isAdGuard = manager === 'AdGuard';
    if (!isAdGuard) {
        return manager;
    }
    const MAC_OS = 'Mac';
    const WIN_OS = 'Windows';
    const os = window.navigator.userAgent.includes(MAC_OS) ? MAC_OS : WIN_OS;
    const recommendedMessage = translator.getMessage('noinst_rec');
    return `AdGuard for ${os} ${recommendedMessage}`;
};
