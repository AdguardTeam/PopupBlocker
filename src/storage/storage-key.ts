/**
 * V3 storage keys for the allowlist and the list of sites with muted notifications.
 */
export const enum OptionName {
    Allowed = 'allowed',
    Silenced = 'silenced',
}

/**
 * V3 storage keys for the instance ID and theme.
 *
 * Keep these keys and {@link OptionName} in a dependency-free module to avoid
 * circular imports and let the metadata builder read them without loading the userscript.
 */
export const StorageKey = {
    InstanceId: '#id',
    Theme: 'theme',
} as const;
