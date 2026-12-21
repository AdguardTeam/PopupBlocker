import '../mocks/gm-api';
import { createOption } from '../../src/storage/Option';
import { OptionName, StorageKey } from '../../src/storage/storage-key';
import { SettingsDao } from '../../src/storage/SettingsDao';
import { createUserscriptApiFacade } from '../../src/storage/UserscriptApiFacade';
import { isValidHost } from '../../src/shared/host';
import { isValidDomain } from '../../src/pages/options/utils/helpers';
import { isInstanceId } from '../../src/shared/random';

const { expect } = chai;

describe('Popup Blocker storage', () => {
    const longestLabel = 'a'.repeat(63);
    const longestHost = [longestLabel, longestLabel, longestLabel, 'b'.repeat(61)].join('.');
    const hosts = [
        'example.org', 'xn--bcher-kva.de', 'localhost', '127.0.0.1', '[::1]', '[2001:db8::1]',
        longestHost, `${longestHost}.`,
        'sub_domain.example.com', 'my_app', 'example.org.', '-bad.com', 'a..b', `${'a'.repeat(64)}.org`,
    ];
    const invalidHosts = [
        '', 'bad host', 'https://a.org', 'a.org:', 'a.org:65535', 'a.org:65536', '300.0.0.1',
        `${longestHost}a`, `${longestHost}a.`, `${'a'.repeat(10000)}.org`,
        'a"b.test', "a'b.test", 'foo!bar.org', 'a+b.org', 'a;b.org', 'a{b}.org', '*.test',
        '[:::]', '[::1]:80', 'EXAMPLE.ORG', 'a.org/path', 'a.org?query', 'a.org#hash', 'user@host',
    ];

    afterEach(() => {
        window.GM_clearStorage();
    });

    it('accepts canonical browser hostnames without a port or list separator', () => {
        hosts.forEach((host) => expect(isValidHost(host), host).to.equal(true));
        [...invalidHosts, 'a,b', null, 42].forEach((host) => expect(isValidHost(host), String(host)).to.equal(false));
    });

    it('checks label boundaries and the domain suffix for manual entries', () => {
        ['example.org', 'my_site.example.org', 'example.org.', longestHost, `${longestHost}.`].forEach((domain) => {
            expect(isValidDomain(domain), domain).to.equal(true);
        });
        [
            ...invalidHosts, 'localhost', '127.0.0.1', '[::1]', 'a.b', '..com', 'a..b.com',
            '-bad.com', 'bad-.com', `${longestLabel}a.org`, `example.${longestLabel}a`,
        ].forEach((domain) => {
            expect(isValidDomain(domain), domain).to.equal(false);
        });
    });

    it('recognizes Base64 and decimal instance IDs at their length limits', () => {
        ['+/'.repeat(16), '01', '1'.repeat(19)].forEach((id) => expect(isInstanceId(id)).to.equal(true));
        ['0', '1'.repeat(20), 'A'.repeat(31), 'B'.repeat(33), '!'.repeat(32), null, 12].forEach((id) => {
            expect(isInstanceId(id)).to.equal(false);
        });
    });

    [OptionName.Allowed, OptionName.Silenced].forEach((key) => {
        it(`keeps valid ${key} entries when loading a mixed list`, () => {
            GM_setValue(key, [...hosts, ...invalidHosts].join(','));

            const option = createOption(key);
            expect(option.getList()).to.deep.equal(hosts);
            option.removeItem('localhost');
            expect(createOption(key).getList()).to.deep.equal(hosts.filter((host) => host !== 'localhost'));
        });

        it(`treats non-string ${key} values as an empty list`, () => {
            GM_setValue(key, ['example.org']);
            const option = createOption(key);
            expect(option.getList()).to.deep.equal([]);
            option.addItem('example.org');
            expect(GM_getValue(key)).to.equal('example.org');
        });
    });

    it('uses the original browser methods when saving and matching hosts after page initialization', () => {
        const option = createOption(OptionName.Allowed);
        let matched: boolean;
        let unknown: boolean;
        const { includes, join } = Array.prototype;
        const hostname = Object.getOwnPropertyDescriptor(URL.prototype, 'hostname');
        const unavailable = (): never => {
            throw new Error('Page method called');
        };

        // Simulate page changes only during the synchronous storage calls.
        /* eslint-disable no-extend-native */
        try {
            Array.prototype.includes = unavailable;
            Array.prototype.join = unavailable;
            Object.defineProperty(URL.prototype, 'hostname', { get: unavailable });
            option.addItem('example.org');
            option.addItem('example.org:8080');
            matched = option.isMember('example.org');
            unknown = option.isMember('other.org');
        } finally {
            Array.prototype.includes = includes;
            Array.prototype.join = join;
            Object.defineProperty(URL.prototype, 'hostname', hostname);
        }
        /* eslint-enable no-extend-native */
        expect(matched).to.equal(true);
        expect(unknown).to.equal(false);
        expect(GM_getValue('allowed')).to.equal('example.org');
    });

    it('does not persist invalid entries from the options page', () => {
        const option = createOption(OptionName.Allowed);
        option.addItem('first.org,second.org');
        option.addItem('example.org/path');
        option.getList().push('invalid host');
        option.addItem('valid.org');
        expect(GM_getValue('allowed')).to.equal('valid.org');
    });

    it('skips cache flushes and reports no save for invalid or duplicate hosts', () => {
        GM_setValue('allowed', 'example.org');
        const settingsDao = new SettingsDao();
        let requests = 0;
        const { send } = XMLHttpRequest.prototype;
        XMLHttpRequest.prototype.send = () => { requests += 1; };
        try {
            expect(settingsDao.setListItem(OptionName.Allowed, 'invalid host')).to.equal(false);
            expect(settingsDao.setListItem(OptionName.Allowed, 'example.org')).to.equal(false);
            expect(requests).to.equal(0);
            expect(settingsDao.setListItem(OptionName.Allowed, 'my_site.example.org')).to.equal(true);
            expect(requests).to.equal(1);
            expect(settingsDao.setListItem(OptionName.Silenced, 'other.org')).to.equal(true);
            expect(settingsDao.setListItem(OptionName.Silenced, 'other.org')).to.equal(false);
            expect(requests).to.equal(2);
            expect(GM_getValue('silenced')).to.equal('other.org');
            expect(GM_getValue('allowed')).to.equal('example.org,my_site.example.org');
        } finally {
            XMLHttpRequest.prototype.send = send;
        }
    });

    it('checks the current site and destination against valid allowlist and silence entries', () => {
        GM_setValue('allowed', 'source.org,invalid host,destination.org');
        GM_setValue('silenced', 'source.org');
        const settingsDao = new SettingsDao();
        const source = createUserscriptApiFacade(settingsDao, null, 'source.org');
        expect(source.originIsAllowed()).to.equal(true);
        expect(source.originIsSilenced()).to.equal(true);
        const other = createUserscriptApiFacade(settingsDao, null, 'other.org');
        expect(other.originIsAllowed()).to.equal(false);
        expect(other.originIsSilenced()).to.equal(false);
        expect(other.originIsAllowed('destination.org')).to.equal(true);
        expect(other.originIsAllowed('invalid host')).to.equal(false);
    });

    it('preserves an existing instance ID', () => {
        const id = 'eOyryuWbTWPoeyiD4zXxmt/JJKSVLOS9';
        const settingsDao = new SettingsDao();
        GM_setValue('#id', id);
        expect(settingsDao.getInstanceID()).to.equal(id);
    });

    it('generates a reusable instance ID for missing or invalid values', () => {
        const { send } = XMLHttpRequest.prototype;
        XMLHttpRequest.prototype.send = () => {};
        try {
            const settingsDao = new SettingsDao();
            [undefined, 'location', 'A'.repeat(31), { id: 'invalid' }].forEach((invalid) => {
                GM_setValue(StorageKey.InstanceId, invalid);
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
