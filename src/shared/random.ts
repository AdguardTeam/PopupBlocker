const crypto = window.crypto || window.msCrypto;

export const getRandomStr = crypto ? () => {
    const buffer = new Uint8Array(24);
    crypto.getRandomValues(buffer);
    return window.btoa(String.fromCharCode.apply(null, buffer));
} : (() => {
    let counter = Date.now() % 1e9;
    // eslint-disable-next-line no-plusplus
    return () => `${Math.floor(Math.random() * 1000000000)}${counter++}`;
})();

// The instance ID becomes a window property name. Accept only the format produced by this generator.
export const isInstanceId = (value: unknown): value is string => typeof value === 'string'
    && (crypto ? /^[A-Za-z0-9+/]{32}$/.test(value) : /^\d{2,19}$/.test(value));
