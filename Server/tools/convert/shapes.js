/* Formes vectorielles : contours SVG relatifs, en vingtiemes de pixel. */

const rgb = (r) => (r.u8() << 16 | r.u8() << 8 | r.u8());

function gradient(r, v, morph) {
    r.align();
    const color = () => { const c = rgb(r); return [c, v >= 3 || morph ? r.u8() : 255]; };
    if (morph) {
        const n = r.u8() & 15, a = [], b = [];
        for (let i = 0; i < n; i++) { a.push([r.u8(), ...color()]); b.push([r.u8(), ...color()]); }
        return [{ spread: 0, stops: a }, { spread: 0, stops: b }];
    }
    const h = r.u8(), stops = [];
    for (let i = 0; i < (h & 15); i++) stops.push([r.u8(), ...color()]);
    return { spread: h >> 6, stops };
}

// [0, couleur, alpha] | [1 lineaire / 2 radial, matrice, repetition, paliers, foyer] | [4, image, matrice, repetee, lissee]
function fillStyle(r, v) {
    const t = r.u8();
    if (t === 0) { const c = rgb(r); return [0, c, v >= 3 ? r.u8() : 255]; }
    if (t === 0x10 || t === 0x12 || t === 0x13) {
        const m = r.matrix(), g = gradient(r, v);
        return [t === 0x10 ? 1 : 2, m, g.spread, g.stops, t === 0x13 ? r.fixed8() : 0];
    }
    if (t >= 0x40 && t <= 0x43) { const id = r.u16(); const m = r.matrix(); return [4, id, m, t & 1 ? 0 : 1, t & 2 ? 0 : 1]; }
    throw new Error('remplissage ' + t);
}

function lineStyle(r, v) {
    const w = r.u16();
    if (v < 4) { const c = rgb(r); return { w, f: [0, c, v >= 3 ? r.u8() : 255], cap: 0, join: 0, ns: 0 }; }
    const a = r.u8(), b = r.u8();
    const s = { w, cap: a >> 6, join: a >> 4 & 3, ns: a >> 1 & 3 };
    if (s.join === 2) s.miter = r.fixed8();
    if (a & 8) s.f = fillStyle(r, v); else { const c = rgb(r); s.f = [0, c, r.u8()]; }
    return s;
}

function count(r, v) { const n = r.u8(); return n === 255 && v >= 2 ? r.u16() : n; }

function styles(r, v) {
    const f = [], l = [];
    for (let n = count(r, v); n--;) f.push(fillStyle(r, v));
    for (let n = count(r, v); n--;) l.push(lineStyle(r, v));
    return [f, l];
}

// Lit les bords ; sink.style(f0,f1,l), sink.edge(x0,y0,cx,cy,x1,y1), sink.layer(f,l)
function records(r, v, sink) {
    r.align();
    let nf = r.ub(4), nl = r.ub(4), x = 0, y = 0;
    for (;;) {
        if (r.ub(1)) {
            if (r.ub(1)) {
                const n = r.ub(4) + 2; let dx = 0, dy = 0;
                if (r.ub(1)) { dx = r.sb(n); dy = r.sb(n); } else if (r.ub(1)) dy = r.sb(n); else dx = r.sb(n);
                sink.edge(x, y, null, null, x + dx, y + dy); x += dx; y += dy;
            } else {
                const n = r.ub(4) + 2, cx = x + r.sb(n), cy = y + r.sb(n), ax = cx + r.sb(n), ay = cy + r.sb(n);
                sink.edge(x, y, cx, cy, ax, ay); x = ax; y = ay;
            }
        } else {
            const fl = r.ub(5);
            if (!fl) break;
            if (fl & 1) { const n = r.ub(5); x = r.sb(n); y = r.sb(n); if (sink.move) sink.move(x, y); }
            const s = {};
            if (fl & 2) s.f0 = r.ub(nf);
            if (fl & 4) s.f1 = r.ub(nf);
            if (fl & 8) s.l = r.ub(nl);
            if (fl & 16) {
                const [f, l] = styles(r, v); r.align();
                nf = r.ub(4); nl = r.ub(4);
                sink.layer(f, l);
                s.f0 = s.f0 || 0; s.f1 = s.f1 || 0; s.l = s.l || 0;
            }
            sink.style(s);
        }
    }
    r.align();
}

const num = (n) => (n < 0 ? String(n) : ' ' + n);
// Contour relatif compact
function svg(chains) {
    let s = '', px = 0, py = 0;
    for (const c of chains) {
        const [x0, y0] = c[0];
        s += `m${x0 - px}${num(y0 - py)}`;
        let sx = x0, sy = y0; px = x0; py = y0;
        let last = 'l'; // apres m, les paires suivantes sont des lignes
        for (const [, , cx, cy, x, y] of c) {
            const k = cx === null ? 'l' : 'q';
            const p = cx === null ? num(x - px) + num(y - py) : num(cx - px) + num(cy - py) + num(x - px) + num(y - py);
            s += k === last ? p : k + p.trimStart();
            last = k; px = x; py = y;
        }
        if (px === sx && py === sy) s += 'z';
    }
    return s;
}

// Relie bout a bout les bords d'un meme remplissage
function chain(edges, close) {
    const from = new Map();
    const k = (x, y) => x + ',' + y;
    edges.forEach((e) => { const a = k(e[0], e[1]); if (!from.has(a)) from.set(a, []); from.get(a).push(e); });
    const used = new Set(), out = [];
    for (const e of edges) {
        if (used.has(e)) continue;
        const c = [e]; used.add(e);
        for (let cur = e; ;) {
            if (cur[4] === e[0] && cur[5] === e[1] && close) break;
            const next = (from.get(k(cur[4], cur[5])) || []).find((q) => !used.has(q));
            if (!next) break;
            used.add(next); c.push(next); cur = next;
        }
        out.push(c);
    }
    return out;
}

// Traits : suites de bords consecutifs, dans l'ordre du dessin
function strokes(edges) {
    const out = [];
    for (const e of edges) {
        const c = out[out.length - 1], l = c && c[c.length - 1];
        if (l && l[4] === e[0] && l[5] === e[1]) c.push(e); else out.push([e]);
    }
    return out;
}

const rev = (e) => { const q = [e[4], e[5], e[2], e[3], e[0], e[1]]; if (e.end) { const f = e.end; q.end = [f[4], f[5], f[2], f[3], f[0], f[1]]; } return q; };

class Builder {
    constructor(f, l) { this.out = []; this.layer(f, l); }
    layer(f, l) { this.flush(); this.f = f; this.l = l; this.fe = new Map(); this.le = new Map(); this.s = { f0: 0, f1: 0, l: 0 }; }
    style(s) { Object.assign(this.s, s); }
    add(m, k, e) { if (!m.has(k)) m.set(k, []); m.get(k).push(e); }
    edge(...e) { this.put(e); }
    put(e) {
        const { f0, f1, l } = this.s;
        if (e[0] === e[4] && e[1] === e[5] && e[2] === null) { if (l) this.add(this.le, l, e); return; }
        if (f0 !== f1) { if (f1) this.add(this.fe, f1, e); if (f0) this.add(this.fe, f0, rev(e)); }
        if (l) this.add(this.le, l, e);
    }
    flush() {
        if (!this.f) return;
        for (const [k, e] of [...this.fe].sort((a, b) => a[0] - b[0])) if (this.f[k - 1]) this.out.push({ f: this.f[k - 1], c: chain(e, true) });
        for (const [k, e] of [...this.le].sort((a, b) => a[0] - b[0])) if (this.l[k - 1]) this.out.push({ s: this.l[k - 1], c: strokes(e) });
    }
}

const box = (b) => [b[0] / 20, b[2] / 20, b[1] / 20, b[3] / 20];
const line = (s) => [s.w, s.f, s.cap, s.join, s.miter || 3, s.ns];

function shape(r, v) {
    const b = r.rect();
    if (v === 4) { r.rect(); r.u8(); }
    const [f, l] = styles(r, v);
    const B = new Builder(f, l);
    records(r, v, B); B.flush();
    // [remplissage, contour] ou [0, contour, trait]
    return { t: 1, b: box(b), d: B.out.map((o) => (o.f ? [o.f, svg(o.c)] : [0, svg(o.c), line(o.s)])) };
}

function glyph(r) {
    const B = new Builder([1], []);
    B.s.f1 = 0;
    records(r, 1, { edge: (...e) => { const { f0, f1 } = B.s; if (f0 || f1) B.put(e); }, style: (s) => B.style(s), layer() {} });
    B.f = [[0]]; B.flush();
    return B.out.length ? svg(B.out[0].c) : '';
}

function morphFill(r) {
    const t = r.u8();
    if (t === 0) { const a = [0, rgb(r), r.u8()], b = [0, rgb(r), r.u8()]; return [a, b]; }
    if (t === 0x10 || t === 0x12 || t === 0x13) {
        const m = r.matrix(), n = r.matrix(), g = gradient(r, 3, true), k = t === 0x10 ? 1 : 2;
        let fa = 0, fb = 0; if (t === 0x13) { fa = r.fixed8(); fb = r.fixed8(); }
        return [[k, m, 0, g[0].stops, fa], [k, n, 0, g[1].stops, fb]];
    }
    const id = r.u16(), m = r.matrix(), n = r.matrix();
    return [[4, id, m, t & 1 ? 0 : 1, t & 2 ? 0 : 1], [4, id, n, t & 1 ? 0 : 1, t & 2 ? 0 : 1]];
}

function morph(r, v) {
    const a = r.rect(), b = r.rect();
    if (v === 2) { r.rect(); r.rect(); r.u8(); }
    const off = r.u32(), endAt = r.p + off;
    const f = [], l = [];
    for (let n = count(r, 3); n--;) f.push(morphFill(r));
    for (let n = count(r, 3); n--;) {
        const w0 = r.u16(), w1 = r.u16();
        if (v === 1) { const c0 = [0, rgb(r), r.u8()], c1 = [0, rgb(r), r.u8()]; l.push([{ w: w0, f: c0, cap: 0, join: 0, ns: 0 }, { w: w1, f: c1, cap: 0, join: 0, ns: 0 }]); continue; }
        const p = r.u8(), q = r.u8(); q;
        const s = { cap: p >> 6, join: p >> 4 & 3, ns: 0 };
        if (s.join === 2) s.miter = r.fixed8();
        let c;
        if (p & 8) c = morphFill(r); else c = [[0, rgb(r), r.u8()], [0, rgb(r), r.u8()]];
        l.push([{ ...s, w: w0, f: c[0] }, { ...s, w: w1, f: c[1] }]);
    }
    const start = [], end = [];
    records(r, 3, { edge: (...e) => start.push(e), style: (s) => start.push(s), layer() {} });
    r.p = endAt; r.bit = 0;
    records(r, 3, { edge: (...e) => end.push(e), style() {}, layer() {} });
    const B = new Builder(f, l);
    let i = 0;
    for (const e of start) {
        if (!Array.isArray(e)) { B.style(e); continue; }
        const g = end[i++] || e;
        const c = e[2] !== null || g[2] !== null;
        const curve = (q) => (c && q[2] === null ? [q[0], q[1], (q[0] + q[4]) / 2, (q[1] + q[5]) / 2, q[4], q[5]] : q.slice());
        const p = curve(e); p.end = curve(g);
        B.put(p);
    }
    B.flush();
    const flat = (cs) => {
        let k = ''; const s = [], t = [];
        for (const c of cs) {
            k += 'M'; s.push(c[0][0], c[0][1]); t.push(c[0].end[0], c[0].end[1]);
            for (const e of c) { if (e[2] === null) { k += 'L'; s.push(e[4], e[5]); t.push(e.end[4], e.end[5]); } else { k += 'Q'; s.push(...e.slice(2, 6)); t.push(...e.end.slice(2, 6)); } }
        }
        return [k, s, t];
    };
    return { t: 2, b: box(a), e: box(b), d: B.out.map((o) => (o.f ? [o.f, flat(o.c)] : [0, flat(o.c), o.s.map(line)])) };
}

module.exports = { shape, morph, glyph, box };
