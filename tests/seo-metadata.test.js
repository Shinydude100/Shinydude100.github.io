const fs = require('fs');
const path = require('path');

const INDEX_HTML_PATH = path.join(__dirname, '..', 'index.html');
const EXPECTED_TITLE = 'Hugo Luna | Systems & Security Architect · Irving & DFW, TX';
const EXPECTED_DESCRIPTION =
    'Minimize network downtime and hardware bottlenecks. High-uptime business networks, 24h stress-tested custom workstations, and Irving/DFW IT consulting.';
const EXPECTED_CANONICAL_URL = 'https://daca.me/';

describe('Google SERP <title>, <meta name="description"> & Social/Canonical Parity (index.html)', () => {
    let rawHtml;
    let parsedDoc;

    beforeEach(() => {
        rawHtml = fs.readFileSync(INDEX_HTML_PATH, 'utf8');
        parsedDoc = new DOMParser().parseFromString(rawHtml, 'text/html');
    });

    afterEach(() => {
        document.head.replaceChildren();
        document.body.replaceChildren();
        document.title = '';
        delete document.modelContext;
        jest.restoreAllMocks();
    });

    test('renders SERP <title> within <= 60 characters (59 chars) with plain-English role and Irving/DFW location', () => {
        const titleElements = parsedDoc.head.querySelectorAll('title');
        expect(titleElements).toHaveLength(1);

        expect(parsedDoc.title).toBe(EXPECTED_TITLE);
        expect(parsedDoc.title.length).toBe(59);
        expect(parsedDoc.title.length).toBeGreaterThanOrEqual(45);
        expect(parsedDoc.title.length).toBeLessThanOrEqual(60);

        // Ensure raw HTML properly entity-encodes ampersands inside <title> without locking single-line layout
        const rawTitleMatch = rawHtml.match(/<title>([\s\S]*?)<\/title>/i);
        expect(rawTitleMatch).not.toBeNull();
        expect(rawTitleMatch[1]).toContain('&amp;');
        expect(rawTitleMatch[1]).not.toMatch(/&\s/);
    });

    test('renders SERP <meta name="description"> within 120..160 characters (151 chars) covering all plain-English outcome hooks', () => {
        const descNodes = parsedDoc.head.querySelectorAll('meta[name="description"]');
        expect(descNodes).toHaveLength(1);

        const content = descNodes[0].getAttribute('content');
        expect(content).toBe(EXPECTED_DESCRIPTION);
        expect(content.length).toBe(151);
        expect(content.length).toBeGreaterThanOrEqual(120);
        expect(content.length).toBeLessThanOrEqual(160);

        // Mirrors Hero <h1> problem/outcome hook and covers all 3 required pillars
        const heroH1 = parsedDoc.querySelector('main h1');
        expect(heroH1).not.toBeNull();
        expect(heroH1.textContent.replace(/\s+/g, ' ').trim()).toBe(
            'Minimize Network Downtime & Hardware Bottlenecks.'
        );
        expect(content).toMatch(/high-uptime business networks/i);
        expect(content).toMatch(/custom workstations/i);
        expect(content).toMatch(/Irving\/DFW IT consulting/i);
    });

    test('includes <link rel="canonical"> and exact Open Graph (og:*) and Twitter Card (twitter:*) parity without duplicate tags', () => {
        const canonicalLinks = parsedDoc.head.querySelectorAll('link[rel="canonical"]');
        expect(canonicalLinks).toHaveLength(1);
        expect(canonicalLinks[0].getAttribute('href')).toBe(EXPECTED_CANONICAL_URL);

        const getMetaByProperty = (prop) => {
            const nodes = parsedDoc.head.querySelectorAll(`meta[property="${prop}"]`);
            expect(nodes).toHaveLength(1);
            return nodes[0].getAttribute('content');
        };

        const getMetaByName = (name) => {
            const nodes = parsedDoc.head.querySelectorAll(`meta[name="${name}"]`);
            expect(nodes).toHaveLength(1);
            return nodes[0].getAttribute('content');
        };

        expect(getMetaByProperty('og:title')).toBe(EXPECTED_TITLE);
        expect(getMetaByProperty('og:description')).toBe(EXPECTED_DESCRIPTION);
        expect(getMetaByProperty('og:type')).toBe('website');
        expect(getMetaByProperty('og:url')).toBe(EXPECTED_CANONICAL_URL);
        expect(getMetaByProperty('og:image')).toBe('https://daca.me/assets/og-home.png?v=2');
        expect(getMetaByProperty('og:image:width')).toBe('1200');
        expect(getMetaByProperty('og:image:height')).toBe('630');
        expect(getMetaByProperty('og:image:alt')).toContain('Hugo Luna');

        expect(getMetaByName('twitter:card')).toBe('summary_large_image');
        expect(getMetaByName('twitter:title')).toBe(EXPECTED_TITLE);
        expect(getMetaByName('twitter:description')).toBe(EXPECTED_DESCRIPTION);
        expect(getMetaByName('twitter:image')).toBe('https://daca.me/assets/og-home.png?v=2');
        expect(getMetaByName('twitter:image:alt')).toBe(getMetaByProperty('og:image:alt'));

        // Verify all self-hosted OG cards exist on disk as valid 1200x630 PNGs < 80 KB
        const pngSig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
        for (const relOg of ['assets/og-home.png', 'assets/og-support-en.png', 'assets/og-support-es.png', 'assets/og-daedalus.png']) {
            const ogBuf = fs.readFileSync(path.join(__dirname, '..', relOg));
            expect(ogBuf.length).toBeLessThan(80 * 1024);
            expect(ogBuf.subarray(0, 8).equals(pngSig)).toBe(true);
            expect(ogBuf.readUInt32BE(16)).toBe(1200);
            expect(ogBuf.readUInt32BE(20)).toBe(630);
        }

        const touchIconBuf = fs.readFileSync(path.join(__dirname, '..', 'assets/apple-touch-icon.png'));
        expect(touchIconBuf.subarray(0, 8).equals(pngSig)).toBe(true);
        expect(touchIconBuf.readUInt32BE(16)).toBe(180);
        expect(touchIconBuf.readUInt32BE(20)).toBe(180);
    });

    test('enforces strict CSP before scripts and stylesheets, charset/viewport metadata, discovery links, and inline JSON-LD @graph structured data', () => {
        const charsetMeta = parsedDoc.head.querySelector('meta[charset]');
        expect(charsetMeta).not.toBeNull();
        expect(charsetMeta.getAttribute('charset').toUpperCase()).toBe('UTF-8');

        const viewportMeta = parsedDoc.head.querySelector('meta[name="viewport"]');
        expect(viewportMeta).not.toBeNull();

        const cspMetas = parsedDoc.head.querySelectorAll('meta[http-equiv="Content-Security-Policy"]');
        expect(cspMetas).toHaveLength(1);
        const cspMeta = cspMetas[0];

        const headChildren = Array.from(parsedDoc.head.children);
        const cspIndex = headChildren.indexOf(cspMeta);
        expect(cspIndex).toBeGreaterThanOrEqual(0);

        const scriptsAndStyles = Array.from(parsedDoc.head.querySelectorAll('script, link[rel="stylesheet"]'));
        expect(scriptsAndStyles.length).toBeGreaterThan(0);
        scriptsAndStyles.forEach((el) => {
            expect(cspIndex).toBeLessThan(headChildren.indexOf(el));
        });

        const cspContent = cspMeta.getAttribute('content') || '';
        expect(cspContent).not.toContain("'unsafe-inline'");

        const directives = new Map(
            cspContent
                .split(';')
                .map((d) => d.trim())
                .filter(Boolean)
                .map((d) => {
                    const [name, ...tokens] = d.split(/\s+/);
                    return [name, tokens];
                })
        );

        expect(
            directives.get('default-src').includes("'self'") ||
                directives.get('default-src').includes("'none'")
        ).toBe(true);
        expect(directives.get('script-src')).toContain("'self'");
        expect(directives.get('script-src')).not.toContain("'inline-speculation-rules'");
        expect(directives.get('style-src')).toContain("'self'");
        expect(directives.get('font-src')).toContain("'self'");
        expect(
            directives.get('form-action').includes("'self'") ||
                directives.get('form-action').includes("'none'")
        ).toBe(true);

        expect(parsedDoc.querySelector('script[type="speculationrules"]')).toBeNull();
        const specRulesPath = path.join(__dirname, '..', 'assets', 'speculation-rules.json');
        expect(fs.existsSync(specRulesPath)).toBe(true);
        const specRules = JSON.parse(fs.readFileSync(specRulesPath, 'utf8'));
        expect(Array.isArray(specRules.prefetch)).toBe(true);
        const ruleJson = JSON.stringify(specRules);
        expect(ruleJson).toContain('"eagerness":"moderate"');
        expect(ruleJson).toContain('"/admin"');
        expect(ruleJson).toContain('"/admin/*"');
        expect(ruleJson).toContain('"/api"');
        expect(ruleJson).toContain('"/api/*"');

        const headersTxt = fs.readFileSync(path.join(__dirname, '..', '_headers'), 'utf8');
        expect(headersTxt).toContain('Speculation-Rules: "/assets/speculation-rules.json"');
        expect(headersTxt).not.toContain("'inline-speculation-rules'");

        expect(parsedDoc.head.querySelector('link[rel="alternate"][type="application/ld+json"][href="/schema.jsonld"]')).not.toBeNull();
        expect(parsedDoc.head.querySelector('link[rel="mcp"][href="/mcp"]')).not.toBeNull();

        // Inline JSON-LD @graph remains valid and intact
        const ldJsonScript = parsedDoc.head.querySelector('script[type="application/ld+json"]');
        expect(ldJsonScript).not.toBeNull();
        const parsedSchema = JSON.parse(ldJsonScript.textContent);
        expect(parsedSchema['@context']).toBe('https://schema.org');
        expect(Array.isArray(parsedSchema['@graph'])).toBe(true);
        expect(parsedSchema['@graph']).toHaveLength(2);
        expect(parsedSchema['@graph'][0]).toMatchObject({
            '@type': 'Person',
            '@id': 'https://daca.me/#person',
            name: 'Hugo Luna'
        });
        expect(parsedSchema['@graph'][1]['@id']).toBe('https://daca.me/#business');
        expect(parsedSchema['@graph'][1].name).toBe('Irving Computer & Tech Support');
        expect([].concat(parsedSchema['@graph'][1]['@type'])).toContain('ProfessionalService');

        // Companion discovery files remain intact
        expect(fs.existsSync(path.join(__dirname, '..', 'llms.txt'))).toBe(true);
        expect(fs.existsSync(path.join(__dirname, '..', 'schema.jsonld'))).toBe(true);
    });

    test('initWebMCP() get_portfolio_info dynamically returns the refreshed SERP document.title', () => {
        document.title = parsedDoc.title;

        const registeredTools = new Map();
        document.modelContext = {
            registerTool: jest.fn((toolDef) => {
                registeredTools.set(toolDef.name, toolDef);
            })
        };

        window.requestIdleCallback = jest.fn((cb) => {
            cb({ didTimeout: false, timeRemaining: () => 50 });
            return 1;
        });
        window.matchMedia = jest.fn().mockImplementation((query) => ({
            matches: false,
            media: query,
            onchange: null,
            addListener: jest.fn(),
            removeListener: jest.fn(),
            addEventListener: jest.fn(),
            removeEventListener: jest.fn(),
            dispatchEvent: jest.fn()
        }));
        window.IntersectionObserver = jest.fn(() => ({
            observe: jest.fn(),
            unobserve: jest.fn(),
            disconnect: jest.fn()
        }));
        global.fetch = jest.fn(() =>
            Promise.resolve({
                ok: true,
                json: () => Promise.resolve([])
            })
        );

        try {
            jest.isolateModules(() => {
                require('../script.js');
            });

            document.dispatchEvent(new Event('DOMContentLoaded'));

            expect(document.modelContext.registerTool).toHaveBeenCalled();
            expect(registeredTools.has('get_portfolio_info')).toBe(true);

            const portfolioTool = registeredTools.get('get_portfolio_info');
            expect(portfolioTool.annotations).toEqual({ readOnlyHint: true });

            const result = portfolioTool.execute();
            expect(result).toMatchObject({
                title: EXPECTED_TITLE,
                architect: 'Hugo Luna',
                location: 'Irving / Dallas-Fort Worth, TX',
                endpoints: {
                    mcp_manifest: '/.well-known/mcp.json',
                    llms_txt: '/llms.txt',
                    schema_jsonld: '/schema.jsonld',
                    support_booking: '/support/',
                    daedalus_lab: '/DaedalusX64/'
                }
            });
        } finally {
            delete global.fetch;
            delete window.requestIdleCallback;
            delete window.IntersectionObserver;
        }
    });

    test('initWebMCP() falls back to setTimeout via navigator.modelContext when requestIdleCallback is unavailable and no-ops safely when modelContext is absent', () => {
        jest.useFakeTimers();
        document.title = parsedDoc.title;
        delete window.requestIdleCallback;

        const registeredViaNavigator = new Map();
        Object.defineProperty(navigator, 'modelContext', {
            configurable: true,
            value: {
                registerTool: jest.fn((toolDef) => {
                    registeredViaNavigator.set(toolDef.name, toolDef);
                })
            }
        });

        window.matchMedia = jest.fn().mockImplementation((query) => ({
            matches: false,
            media: query,
            onchange: null,
            addListener: jest.fn(),
            removeListener: jest.fn(),
            addEventListener: jest.fn(),
            removeEventListener: jest.fn(),
            dispatchEvent: jest.fn()
        }));
        window.IntersectionObserver = jest.fn(() => ({
            observe: jest.fn(),
            unobserve: jest.fn(),
            disconnect: jest.fn()
        }));
        global.fetch = jest.fn(() =>
            Promise.resolve({
                ok: true,
                json: () => Promise.resolve([])
            })
        );

        try {
            jest.isolateModules(() => {
                require('../script.js');
            });

            document.dispatchEvent(new Event('DOMContentLoaded'));
            jest.runOnlyPendingTimers();

            expect(registeredViaNavigator.has('get_portfolio_info')).toBe(true);
            expect(registeredViaNavigator.get('get_portfolio_info').execute().title).toBe(EXPECTED_TITLE);

            // Verify graceful no-op when both document.modelContext and navigator.modelContext are absent
            delete navigator.modelContext;
            expect(() => {
                document.dispatchEvent(new Event('DOMContentLoaded'));
                jest.runOnlyPendingTimers();
            }).not.toThrow();
        } finally {
            delete navigator.modelContext;
            delete global.fetch;
            delete window.IntersectionObserver;
            jest.useRealTimers();
        }
    });
});
