import { execRegExp } from './protected-api';

const crypto = window.crypto || window.msCrypto;

const RANDOM_BYTES = 24;
const COUNTER_MODULUS = 1e9;

export const getRandomStr = crypto ? () => {
    const buffer = new Uint8Array(RANDOM_BYTES);
    crypto.getRandomValues(buffer);
    return window.btoa(String.fromCharCode.apply(null, buffer));
} : (() => {
    let counter = Date.now() % COUNTER_MODULUS;
    // eslint-disable-next-line no-plusplus
    return () => `${Math.floor(Math.random() * COUNTER_MODULUS)}${counter++}`;
})();

// 24 bytes encode to 32 Base64 characters. The fallback joins two decimal numbers.
const BASE64_ID = /^[A-Za-z0-9+/]{32}$/;
const DECIMAL_ID = /^\d{2,19}$/;

/**
 * Recognizes IDs from both generators so a change in crypto availability preserves the ID.
 *
 * @param value Stored instance ID.
 * @returns Whether the ID has a supported format.
 */
export const isInstanceId = (value: unknown): value is string => typeof value === 'string'
    && (!!execRegExp(BASE64_ID, value) || !!execRegExp(DECIMAL_ID, value));
