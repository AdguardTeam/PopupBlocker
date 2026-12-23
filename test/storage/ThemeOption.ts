import '../mocks/gm-api';
import { themeOption } from '../../src/storage/ThemeOption';
import { StorageKey } from '../../src/storage/storage-key';
import { Theme } from '../../src/theme';

const { expect } = chai;

describe('ThemeOption', () => {
    afterEach(window.GM_clearStorage);

    it('reports no choice when the key has never been written', () => {
        expect(themeOption.getStored()).to.equal(null);
    });

    it('treats an empty stored value as "follow the OS"', () => {
        GM_setValue(StorageKey.Theme, '');
        expect(themeOption.getStored()).to.equal(null);
    });

    it('reads back an explicit choice', () => {
        themeOption.setStored(Theme.Dark);
        expect(themeOption.getStored()).to.equal(Theme.Dark);

        themeOption.setStored(Theme.Light);
        expect(themeOption.getStored()).to.equal(Theme.Light);
    });

    it('stores the choice under the theme key as a plain string', () => {
        themeOption.setStored(Theme.Dark);
        expect(GM_getValue(StorageKey.Theme)).to.equal('dark');
    });

    it('keeps the previous choice when the options page supplies an invalid theme', () => {
        themeOption.setStored(Theme.Dark);
        themeOption.setStored('blue' as Theme);
        expect(themeOption.getStored()).to.equal(Theme.Dark);
    });

    it('ignores values in storage that are not a theme', () => {
        GM_setValue(StorageKey.Theme, 'blue');
        expect(themeOption.getStored()).to.equal(null);

        GM_setValue(StorageKey.Theme, 42);
        expect(themeOption.getStored()).to.equal(null);
    });
});
