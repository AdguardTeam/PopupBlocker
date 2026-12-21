import { SettingsDao } from '../storage/SettingsDao';
import { AlertController } from '../ui/alert/AlertController';
import { createUserscriptApiFacade } from '../storage/UserscriptApiFacade';
import { OPTIONS_PAGE_URL, OPTIONS_PAGE_CONTEXT_NAME } from '../shared';

export const initApiFacade = () => {
    const settingsDao = new SettingsDao();
    const alertController = new AlertController(settingsDao, () => {
        window.open(OPTIONS_PAGE_URL, OPTIONS_PAGE_CONTEXT_NAME);
    });
    return createUserscriptApiFacade(settingsDao, alertController, window.location.hostname);
};
