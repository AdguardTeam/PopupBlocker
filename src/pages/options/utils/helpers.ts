import { isValidHost } from '../../../shared/host';
import { translator } from '../../../i18n/translator';

// Manual entries must also have a domain suffix, unlike local hosts saved from notifications.
export const isValidDomain = (domain: string): boolean => isValidHost(domain) && /^.+\.[a-z]{2,63}\.?$/.test(domain);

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
