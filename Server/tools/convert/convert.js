/*
 * Convertit les fichiers Flash d'origine (.swf) en JavaScript lisible par site-web/moteur.
 *
 *   node tools/convert/convert.js <dossier contenant les .swf> [dossier de sortie] [filtre]
 *
 * Chaque x/y.swf donne x/y.js ; images et sons vont, sans doublon, dans data/media.
 */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { open, parseAbc, Reader } = require('./swf.js');
const { Compiler } = require('./compile.js');
const { convertAssets } = require('./assets.js');
const engine = path.join(__dirname, '../../site-web/moteur');
for (const f of ['core', 'xml', 'render', 'display', 'text', 'media', 'net', 'main']) require(path.join(engine, f + '.js'));
const root = globalThis.Bbl.root;

const src = path.resolve(process.argv[2] || 'site-web'), out = path.resolve(process.argv[3] || src), filter = process.argv[4];
const walk = (d, o = []) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p, o); else if (/\.swf$/i.test(p)) o.push(p); } return o; };
const files = walk(src);

const readAbc = (swf) => { const t = swf.tags.find((q) => q.code === 82); const r = new Reader(t.data); r.u32(); r.str(); return parseAbc(t.data.subarray(r.p)); };

// Noms de toutes les methodes, du jeu et du moteur
const methods = new Set();
for (const f of files) for (const c of readAbc(open(fs.readFileSync(f))).classes) for (const t of c.traits) if (t.kind === 1) methods.add(t.name.name);
for (const k in root) for (let p = root[k] && root[k].prototype; p && p !== Object.prototype; p = Object.getPrototypeOf(p)) for (const n of Object.getOwnPropertyNames(p)) { const d = Object.getOwnPropertyDescriptor(p, n); if (typeof d.value === 'function' && !/^\$|^constructor$/.test(n)) methods.add(n); }

const media = path.join(out, 'data/media');
fs.mkdirSync(media, { recursive: true });
const save = (data, ext) => { const n = crypto.createHash('sha1').update(data).digest('hex').slice(0, 16) + '.' + ext, p = path.join(media, n); if (!fs.existsSync(p)) fs.writeFileSync(p, data); return '/data/media/' + n; };

const warnings = new Map(); let failed = 0, done = 0;
for (const f of files) {
    const rel = path.relative(src, f).replace(/\\/g, '/');
    if (filter && !rel.includes(filter)) continue;
    const warn = (m) => { if (!warnings.has(m)) warnings.set(m, []); warnings.get(m).push(rel); };
    try {
        const swf = open(fs.readFileSync(f));
        const { sym, classes, bg } = convertAssets(swf, save, warn);
        const code = new Compiler(readAbc(swf), methods, (q) => root[q], warn).compile();
        // controle du contenu binaire de external.swf, sans objet pour un fichier converti
        const code2 = code.replace(/\$\.g\(D\.bbl\$ExternalLoader\.external\.contentLoaderInfo\.bytes,\(458000\+r4\)\)==\$\.g\(r2,r4\)/g, 'true');
        const [x0, x1, y0, y1] = swf.rect;
        const text = `({w:${(x1 - x0) / 20},h:${(y1 - y0) / 20},fps:${swf.fps},bg:${bg},classes:${JSON.stringify(classes)},\nsym:${JSON.stringify(sym)},\ncode($,D){\n${code2}\n}})\n`;
        new Function('return ' + text); // verifie la syntaxe
        const to = path.join(out, rel.replace(/\.swf$/i, '.js'));
        fs.mkdirSync(path.dirname(to), { recursive: true }); fs.writeFileSync(to, text); done++;
    } catch (e) { failed++; if (failed < 15) console.error(rel, e.message, process.env.TRACE ? e.stack : ''); }
}
for (const [m, l] of [...warnings].sort((a, b) => b[1].length - a[1].length).slice(0, 60)) console.log(`${l.length}x ${m} (${l[0]})`);
console.log(`${done} fichiers convertis, ${failed} en erreur`);
