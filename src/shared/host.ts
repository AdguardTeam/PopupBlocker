import {
    execRegExp,
    getUrlHostname,
    URLCtor,
} from './protected-api';

// An ASCII DNS name fits in 253 characters, excluding the optional trailing root dot.
const MAX_HOST_LENGTH = 253;
const HOST_CHARS = /^(?:[a-z0-9._-]+|\[[a-f0-9:]+\])$/;

/**
 * Accept canonical HTTP(S) hostnames within the storage limits, including
 * local names and IP addresses. Ports and list separators are excluded.
 *
 * @param value Candidate from storage or the options page.
 * @returns Whether the value can be stored and matched verbatim.
 */
export const isValidHost = (value: unknown): value is string => {
    if (typeof value !== 'string' || !value) {
        return false;
    }
    const length = value[value.length - 1] === '.' ? value.length - 1 : value.length;
    if (length > MAX_HOST_LENGTH || !execRegExp(HOST_CHARS, value)) {
        return false;
    }
    try {
        return getUrlHostname(new URLCtor(`http://${value}`)) === value;
    } catch {
        return false;
    }
};
