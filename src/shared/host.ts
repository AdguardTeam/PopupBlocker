/**
 * Match the browser's HTTP(S) hostname, which excludes the port.
 * A comma would split a single entry in the stored list.
 *
 * @param value Candidate from storage or the options page.
 * @returns Whether the value can match a hostname verbatim.
 */
export const isValidHost = (value: unknown): value is string => {
    if (typeof value !== 'string' || !value || value.includes(',')) {
        return false;
    }
    try {
        return new URL(`http://${value}`).hostname === value;
    } catch {
        return false;
    }
};
