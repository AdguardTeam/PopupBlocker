// The options page accepts a port. Notifications also supply local hostnames and IP addresses.
const HOST = /^([a-z0-9.-]+|\[[a-f0-9:]+\])(?::(\d{1,5}))?$/i;
const LABEL = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i;

export const isValidHost = (value: unknown): value is string => {
    if (typeof value !== 'string' || value.length > 260) {
        return false;
    }

    const match = HOST.exec(value);
    if (!match || (match[2] && Number(match[2]) > 65535)) {
        return false;
    }

    const [, hostname] = match;
    if (hostname.startsWith('[') || /(?:^|\.)\d+\.?$/.test(hostname)) {
        // Let the browser check IP syntax and reject abbreviated or out-of-range addresses.
        try {
            return new URL(`http://${hostname}`).hostname === hostname;
        } catch {
            return false;
        }
    }

    const domain = hostname.endsWith('.') ? hostname.slice(0, -1) : hostname;
    return domain.length <= 253 && domain.split('.').every((label) => LABEL.test(label));
};
