import '../mocks/gm-api';
import {
    Option,
    OptionName,
    optionsApi,
} from '../../src/storage/Option';
import { settingsDao } from '../../src/storage/SettingsDao';
import { UserscriptApiFacade } from '../../src/storage/UserscriptApiFacade';

const { expect } = chai;

describe('Popup Blocker storage', () => {
    afterEach(() => {
        window.GM_clearStorage();
        optionsApi.allowed.updateList();
        optionsApi.silenced.updateList();
    });

    [OptionName.Allowed, OptionName.Silenced].forEach((key) => {
        it(`keeps valid ${key} entries when loading a mixed list`, () => {
            const hosts = ['example.org', 'xn--bcher-kva.de', 'localhost', 'example.org:8080', '127.0.0.1', '[::1]'];
            const invalid = ['', 'a..b', 'bad host', '-bad.com', 'https://a.org', 'a.org:65536', '300.0.0.1', '[:::]'];
            GM_setValue(key, [...hosts, ...invalid].join(','));

            const option = new Option(key);
            expect(option.getList()).to.deep.equal(hosts);
            option.removeItem('localhost');
            expect(new Option(key).getList()).to.deep.equal(hosts.filter((host) => host !== 'localhost'));
        });

        it(`treats non-string ${key} values as an empty list`, () => {
            GM_setValue(key, ['example.org']);
            const option = new Option(key);
            expect(option.getList()).to.deep.equal([]);
            option.addItem('example.org');
            expect(GM_getValue(key)).to.equal('example.org');
        });
    });

    it('does not persist invalid entries from the options page', () => {
        const option = new Option(OptionName.Allowed);
        option.addItem('first.org,second.org');
        option.addItem('example.org/path');
        option.getList().push('invalid host');
        option.addItem('valid.org');
        expect(GM_getValue('allowed')).to.equal('valid.org');
    });

    it('checks both the current site and the popup destination against the saved allowlist', () => {
        GM_setValue('allowed', 'source.org,invalid host,destination.org');
        GM_setValue('silenced', 'source.org');
        optionsApi.allowed.updateList();
        optionsApi.silenced.updateList();
        const facade = new UserscriptApiFacade(settingsDao, null);
        facade.domain = 'source.org';
        expect(facade.originIsAllowed()).to.equal(true);
        expect(facade.originIsSilenced()).to.equal(true);
        facade.domain = 'other.org';
        expect(facade.originIsAllowed()).to.equal(false);
        expect(facade.originIsSilenced()).to.equal(false);
        expect(facade.originIsAllowed('destination.org')).to.equal(true);
    });

    it('preserves an existing instance ID', () => {
        const id = 'eOyryuWbTWPoeyiD4zXxmt/JJKSVLOS9';
        GM_setValue('#id', id);
        expect(settingsDao.getInstanceID()).to.equal(id);
    });

    it('generates a reusable instance ID for missing or invalid values', () => {
        const { send } = XMLHttpRequest.prototype;
        XMLHttpRequest.prototype.send = () => {};
        try {
            [undefined, 'location', 'A'.repeat(31), { id: 'invalid' }].forEach((invalid) => {
                GM_setValue('#id', invalid);
                const id = settingsDao.getInstanceID();
                expect(id).to.be.a('string').and.not.equal(invalid);
                expect(GM_getValue('#id')).to.equal(id);
                expect(settingsDao.getInstanceID()).to.equal(id);
            });
        } finally {
            XMLHttpRequest.prototype.send = send;
        }
    });
});
