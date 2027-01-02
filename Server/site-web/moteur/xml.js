/* XML et XMLList d'ActionScript 3 (E4X), limites a ce dont le jeu se sert. */
(function (global) {
'use strict';
const $ = global.Bbl, root = $.root;

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0' };
$.unent = (s) => s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, e) => (e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : +e.slice(1)) : ENT[e] !== undefined ? ENT[e] : m));
$.ent = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Comme Flash, accepte deux attributs colles : a="1"b="2" (niveaux du donjon).
// Noeud : { n: nom, a: attributs, c: enfants, p: parent } ou { t: texte }
function parse(src) {
    const top = { n: null, a: {}, c: [] }; let cur = top;
    const re = /<!--[\s\S]*?-->|<!\[CDATA\[([\s\S]*?)\]\]>|<\?[\s\S]*?\?>|<![^>]*>|<\/\s*([\w:.-]+)\s*>|<([\w:.-]+)((?:\s+[\w:.-]+\s*=\s*(?:"[^"]*"|'[^']*')(?:[\w:.-]+\s*=\s*(?:"[^"]*"|'[^']*'))*)*)\s*(\/?)>|([^<]+)/g;
    let m, last = 0;
    while ((m = re.exec(src))) {
        if (m.index !== last) bad();
        last = re.lastIndex;
        if (m[1] !== undefined) cur.c.push({ t: m[1], p: cur });
        else if (m[2]) { if (cur.n !== m[2]) bad(); cur = cur.p; }
        else if (m[3]) {
            const e = { n: m[3], a: {}, c: [], p: cur };
            m[4].replace(/([\w:.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g, (_, k, a, b) => { e.a[k] = $.unent(a !== undefined ? a : b); return ''; });
            cur.c.push(e); if (!m[5]) cur = e;
        } else if (m[6] !== undefined && m[6].trim()) cur.c.push({ t: $.unent(m[6].trim()), p: cur });
    }
    if (last !== src.length || cur !== top) bad();
    return top;
}
const bad = () => { const e = new TypeError('Error #1088: document XML mal forme.'); e.errorID = 1088; throw e; };

const text = (e) => (e.t !== undefined ? e.t : e.c.map(text).join(''));
const simple = (e) => e.t !== undefined || !e.c.some((c) => c.n);
const ser = (e, d = '') => {
    if (e.t !== undefined) return d + $.ent(e.t);
    const at = Object.keys(e.a).map((k) => ` ${k}="${$.ent(e.a[k])}"`).join('');
    if (!e.c.length) return `${d}<${e.n}${at}/>`;
    if (simple(e)) return `${d}<${e.n}${at}>${e.c.map((c) => ser(c)).join('')}</${e.n}>`;
    return `${d}<${e.n}${at}>\n${e.c.map((c) => ser(c, d + '  ')).join('\n')}\n${d}</${e.n}>`;
};

const M = {
    toString() { return this.length === 1 ? (simple(this[0]) ? text(this[0]) : ser(this[0])) : this.map((e) => ser(e)).join('\n'); },
    toXMLString() { return this.map((e) => ser(e)).join('\n'); },
    length() { return this.length; },
    children() { return list(this.flatMap((e) => e.c || [])); },
    elements(n = '*') { return list(this.flatMap((e) => (e.c || []).filter((c) => c.n && (n === '*' || c.n === n)))); },
    child(n) { return /^\d+$/.test(n) ? list([].concat(...this.map((e) => (e.c[n] ? [e.c[n]] : [])))) : get(this, String(n)); },
    attribute(n) { return get(this, '@' + n); },
    attributes() { return list(this.flatMap((e) => Object.keys(e.a || {}).map((k) => ({ t: e.a[k], an: k, p: e })))); },
    descendants(n = '*') { const o = []; const rec = (e) => (e.c || []).forEach((c) => { if (c.n && (n === '*' || c.n === n)) o.push(c); rec(c); }); this.forEach(rec); return list(o); },
    text() { return list(this.flatMap((e) => (e.c || []).filter((c) => c.t !== undefined))); },
    name() { const e = this[0]; return e ? e.an || e.n || null : null; },
    localName() { return M.name.call(this); },
    parent() { return this[0] && this[0].p && this[0].p.n ? list([this[0].p]) : undefined; },
    childIndex() { return this[0].p ? this[0].p.c.indexOf(this[0]) : -1; },
    nodeKind() { return this[0].an ? 'attribute' : this[0].t !== undefined ? 'text' : 'element'; },
    hasSimpleContent() { return this.every(simple); },
    hasComplexContent() { return !this.every(simple); },
    appendChild(x) { this[0].c.push(...nodes(x, this[0])); return this.$self; },
    copy() { return list(parse(M.toXMLString.call(this)).c); },
    setName(n) { this[0].n = String(n); },
    hasOwnProperty(n) { return get(this, String(n)).$n.length > 0; },
    valueOf() { return this.$self; },
};
const nodes = (x, p) => (x && x.$xml ? x.$n.map((e) => { e.p = p; return e; }) : [{ t: String(x), p }]);
function get(l, k) {
    if (k === '@*') return M.attributes.call(l);
    if (k[0] === '@') return list(l.flatMap((e) => (e.a && k.slice(1) in e.a ? [{ t: e.a[k.slice(1)], an: k.slice(1), p: e }] : [])));
    if (k === '*') return M.children.call(l);
    return list(l.flatMap((e) => (e.c || []).filter((c) => c.n === k)));
}
const H = {
    get(t, k, self) {
        const l = t.l;
        if (typeof k === 'symbol') {
            if (k === Symbol.toPrimitive) return () => M.toString.call(l);
            return undefined;
        }
        if (k === '$xml') return true;
        if (k === '$n') return l;
        if (k === '$keys') return () => l.map((_, i) => String(i));
        if (k === 'constructor') return XMLList;
        if (k[0] === '$') return undefined;
        if (/^\d+$/.test(k)) return l[k] ? list([l[k]]) : undefined;
        const r = get(l, k);
        if (!r.$n.length && M[k]) return (...a) => { l.$self = self; return M[k].apply(l, a); };
        return r;
    },
    set(t, k, v) {
        const e = t.l[0]; if (!e || typeof k === 'symbol') return true;
        if (k[0] === '@') { e.a[k.slice(1)] = String(v); return true; }
        const c = e.c.find((q) => q.n === k);
        if (c) c.c = nodes(v, c); else { const n = { n: k, a: {}, c: [], p: e }; n.c = nodes(v, n); e.c.push(n); }
        return true;
    },
    has(t, k) { return typeof k === 'string' && (/^\d+$/.test(k) ? !!t.l[k] : get(t.l, k).$n.length > 0); },
    getPrototypeOf() { return XMLList.prototype; },
};
const list = (l) => new Proxy({ l }, H);

class XMLList extends $.Obj { static $make(x) { return x && x.$xml ? x : list(x === undefined || x === null ? [] : parse(String(x)).c); } static $cast(x) { return XMLList.$make(x); } }
class XML extends XMLList {
    static $make(x) { if (x && x.$xml) return x; const c = parse(x === undefined || x === null ? '' : String(x)).c.filter((e) => e.n || e.t); return list(c.length ? [c.find((e) => e.n) || c[0]] : [{ t: '' }]); }
    static $cast(x) { return XML.$make(x); }
}
XML.ignoreWhitespace = true;
$.def('XMLList', XMLList); $.def('XML', XML);
$.parseMarkup = parse;
})(typeof window === 'undefined' ? globalThis : window);
