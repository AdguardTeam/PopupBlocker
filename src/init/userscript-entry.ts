import { initApiFacade } from './api-facade-init';
import {
    isOptionsPage,
    exposeStorage,
    appendScript,
} from './utils';
// eslint-disable-next-line import/no-unresolved, import/extensions
import { popupBlocker } from '../../tmp/page-script-bundle';

const win = typeof unsafeWindow !== 'undefined' ? unsafeWindow.window : window;

if (isOptionsPage(win)) {
    exposeStorage(win);
} else {
    const api = initApiFacade();
    if (typeof InstallTrigger !== 'undefined' && document.currentScript) {
        // Firefox runs the injected script in a separate context. Keep the bridge
        // available only during synchronous execution, even if CSP blocks the script.
        const key = `__PB${Math.floor(Math.random() * 1e9)}__`;
        win[key] = cloneInto(api, win, { cloneFunctions: true });
        try {
            appendScript(`(${popupBlocker.toString()})(this, this['${key}'])`);
        } finally {
            delete win[key];
        }
    } else {
        popupBlocker(win, api);
    }
}
