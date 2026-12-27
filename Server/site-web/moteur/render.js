/* Dessin sur canvas : formes, degrades, masques, filtres, fusions, BitmapData. */
(function (global) {
'use strict';
const $ = global.Bbl, root = $.root, mul = $.mul, inv = $.inv, cmul = $.cmul;

const R = $.R = {};
R.canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; };
let scratch = null;
R.scratch = () => scratch || (scratch = R.canvas(1, 1).getContext('2d'));

// Canvas de travail reutilises
const pool = [];
const borrow = (w, h) => {
    let i = pool.findIndex((c) => c.width >= w && c.height >= h && c.width * c.height <= 4 * w * h + 65536);
    const c = i >= 0 ? pool.splice(i, 1)[0] : R.canvas(Math.ceil(w / 64) * 64, Math.ceil(h / 64) * 64);
    const x = c.getContext('2d');
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, c.width, c.height);
    return c;
};
const release = (c) => { if (pool.length < 12) pool.push(c); };

const clamp = (v) => (v < 0 ? 0 : v > 255 ? 255 : v);
const isId = (c) => c === $.cid || (c[0] === 1 && c[1] === 1 && c[2] === 1 && c[3] === 1 && !c[4] && !c[5] && !c[6] && !c[7]);
const onlyAlpha = (c) => c[0] === 1 && c[1] === 1 && c[2] === 1 && !c[4] && !c[5] && !c[6] && !c[7] && c[3] <= 1;
R.css = (rgb, a, c) => {
    const r = clamp((rgb >> 16 & 255) * c[0] + c[4]), g = clamp((rgb >> 8 & 255) * c[1] + c[5]), b = clamp((rgb & 255) * c[2] + c[6]);
    return `rgba(${r | 0},${g | 0},${b | 0},${clamp(a * c[3] + c[7]) / 255})`;
};
const sameCx = (a, b) => a === b || (a && a[0] === b[0] && a[1] === b[1] && a[2] === b[2] && a[3] === b[3] && a[4] === b[4] && a[5] === b[5] && a[6] === b[6] && a[7] === b[7]);

// ---- Images

// Image recoloree, gardee tant que la couleur ne change pas
R.tint = (img, c, holder) => {
    if (onlyAlpha(c)) return img;
    const pix = perPixel(c), k = [c[0], c[1], c[2], c[4], c[5], c[6], pix ? c[3] + '/' + c[7] : ''].join();
    const cache = holder.$tints || (holder.$tints = new Map());
    if (holder.$tintV !== holder.$pv) { cache.clear(); holder.$tintV = holder.$pv; }
    let t = cache.get(k);
    if (t) return t;
    if (cache.size > 8) cache.clear();
    t = R.canvas(img.width, img.height);
    const x = t.getContext('2d'); x.drawImage(img, 0, 0);
    const d = x.getImageData(0, 0, t.width, t.height), p = d.data;
    for (let i = 0; i < p.length; i += 4) if (p[i + 3]) { p[i] = p[i] * c[0] + c[4]; p[i + 1] = p[i + 1] * c[1] + c[5]; p[i + 2] = p[i + 2] * c[2] + c[6]; if (pix) p[i + 3] = p[i + 3] * c[3] + c[7]; }
    x.putImageData(d, 0, 0);
    cache.set(k, t);
    return t;
};
// Opacite d'une image : appliquee pixel par pixel des qu'un decalage ou un facteur > 1 intervient
const perPixel = (c) => c[7] !== 0 || c[3] > 1;
const imgAlpha = R.imgAlpha = (c) => (perPixel(c) ? 1 : Math.max(0, c[3]));
const alphaOf = (c) => Math.max(0, Math.min(1, c[3] + c[7] / 255));

// ---- Formes : liste de { f: remplissage, s: trait, p: Path2D, u: unite }

function toCanvasGradient(x, f, c) {
    let g, stops = f[3].map(([r, col, a]) => [r / 255, col, a]);
    if (f[1 - 1] === 1) {
        let n = 0;
        if (f[2] && stops.length) {
            n = 4; const base = stops; stops = [];
            for (let i = -n; i <= n; i++) {
                const flip = f[2] === 1 && i & 1;
                (flip ? base.slice().reverse() : base).forEach(([r, col, a]) => stops.push([((flip ? 1 - r : r) + i + n) / (2 * n + 1), col, a]));
            }
        }
        g = x.createLinearGradient(-16384 - 32768 * n, 0, 16384 + 32768 * n, 0);
    } else {
        let n = 1;
        if (f[2] && stops.length) {
            n = 5; const base = stops; stops = [];
            for (let i = 0; i < n; i++) { const flip = f[2] === 1 && i & 1; (flip ? base.slice().reverse() : base).forEach(([r, col, a]) => stops.push([((flip ? 1 - r : r) + i) / n, col, a])); }
        }
        const fo = Math.max(-0.99, Math.min(0.99, f[4] || 0));
        g = x.createRadialGradient(fo * 16384, 0, 0, 0, 0, 16384 * n);
    }
    stops.forEach(([r, col, a]) => g.addColorStop(Math.max(0, Math.min(1, r)), R.css(col, a, c)));
    return g;
}

function sub(path, m) { const p = new Path2D(); const [a, b, c, d, e, f] = m; p.addPath(path, new DOMMatrix([a, b, c, d, e, f])); return p; }

// Prepare la couleur d'un remplissage ; renvoie la matrice propre au remplissage, s'il en a une
function setFill(x, f, c, e, swf, stroke) {
    const key = stroke ? 'strokeStyle' : 'fillStyle';
    if (f[0] === 0) {
        if (!sameCx(e.cx, c)) { e.cx = c; e.css = R.css(f[1], f[2], c); }
        x[key] = e.css; return null;
    }
    const u = e.u;
    if (f[0] === 4) {
        const bmp = typeof f[1] === 'number' ? swf && swf.image(f[1]) : f[1];
        if (!bmp) return false;
        const src = R.tint(bmp.$cvs(), c, bmp);
        const pat = x.createPattern(src, f[3] ? 'repeat' : 'no-repeat');
        if (!pat) return false;
        x[key] = pat; x.globalAlpha = imgAlpha(c); x.imageSmoothingEnabled = !!f[4];
        // l'image est en pixels, sa matrice en pixels ou en vingtiemes
        return u === 1 ? f[2] : [f[2][0], f[2][1], f[2][2], f[2][3], f[2][4] * 20, f[2][5] * 20];
    }
    if (!sameCx(e.cx, c)) { e.cx = c; e.g = toCanvasGradient(x, f, c); }
    x[key] = e.g;
    return u === 1 ? mul(f[1], [0.05, 0, 0, 0.05, 0, 0]) : [f[1][0], f[1][1], f[1][2], f[1][3], f[1][4] * 20, f[1][5] * 20];
}

const CAPS = ['round', 'butt', 'square'], JOINS = ['round', 'bevel', 'miter'];

// Dessin sans lissage (qualite "low") : le jeu lit ensuite la couleur exacte des pixels
// (sols, portes, eau...), un bord adouci donnerait des couleurs qui n'existent pas.
R.raw = false;
function rawEntries(x, list, m, c, swf) {
    const w = x.canvas.width, h = x.canvas.height;
    for (const e of list) {
        const t = borrow(w, h), y = t.getContext('2d');
        entries(y, [e], m, c, swf);
        const solid = (e.f || e.s[1])[0] === 0, css = solid && /^#(..)(..)(..)$/.exec(e.f ? y.fillStyle : y.strokeStyle);
        if (css) {
            y.setTransform(1, 0, 0, 1, 0, 0);
            const img = y.getImageData(0, 0, w, h), u = new Uint32Array(img.data.buffer), v = (0xff000000 | parseInt(css[3] + css[2] + css[1], 16)) >>> 0;
            for (let i = 0; i < u.length; i++) if (u[i]) u[i] = u[i] >>> 24 >= 128 ? v : 0;
            y.putImageData(img, 0, 0);
        }
        x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(t, 0, 0, w, h, 0, 0, w, h);
        release(t);
    }
}
R.entries = (x, list, m, c, swf) => (R.raw ? rawEntries : entries)(x, list, m, c, swf);
const entries = (x, list, m, c, swf) => {
    for (let i = 0; i < list.length; i++) {
        const e = list[i], u = e.u;
        if (e.f) {
            const fm = setFill(x, e.f, c, e, swf);
            if (fm === false) continue;
            if (fm) {
                if (!e.fp) { const v = inv(fm); if (!v[0] && !v[1] && !v[2] && !v[3]) continue; e.fp = sub(e.p, v); }
                const t = mul(mul(m, [u, 0, 0, u, 0, 0]), fm);
                x.setTransform(t[0], t[1], t[2], t[3], t[4], t[5]);
                x.fill(e.fp, 'evenodd');
            } else { x.setTransform(m[0] * u, m[1] * u, m[2] * u, m[3] * u, m[4], m[5]); x.fill(e.p, 'evenodd'); }
        } else if (e.s) {
            const [w, f, cap, join, miter, ns] = e.s;
            if (setFill(x, f, c, e, swf, true) === false) continue;
            const s = Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2])) * u || 1e-6;
            x.setTransform(m[0] * u, m[1] * u, m[2] * u, m[3] * u, m[4], m[5]);
            x.lineWidth = ns === 3 ? Math.max(1, w * u) / s : Math.max(w, 1 / s);
            x.lineCap = CAPS[cap]; x.lineJoin = JOINS[join]; x.miterLimit = miter;
            x.stroke(e.p);
        }
        x.globalAlpha = 1;
    }
};
R.hit = (list, px, py) => {
    const x = R.scratch();
    for (const e of list) {
        const a = px / e.u, b = py / e.u;
        if (e.f ? x.isPointInPath(e.p, a, b, 'evenodd') : (x.lineWidth = Math.max(e.s[0], 1 / e.u), x.lineCap = CAPS[e.s[2]], x.lineJoin = JOINS[e.s[3]], x.isPointInStroke(e.p, a, b))) return true;
    }
    return false;
};

// Dessins d'un symbole, prepares une seule fois
R.shapeEntries = (sym) => sym.$e || (sym.$e = sym.d.map(([f, p, s]) => ({ f: f || null, s, p: new Path2D(p), u: 0.05 })));

const mix = (a, b, t) => a + (b - a) * t;
const mixArr = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const mixRgb = (a, b, t) => Math.round(mix(a >> 16 & 255, b >> 16 & 255, t)) << 16 | Math.round(mix(a >> 8 & 255, b >> 8 & 255, t)) << 8 | Math.round(mix(a & 255, b & 255, t));
const mixFill = ([a, b], t) => {
    if (a[0] === 0) return [0, mixRgb(a[1], b[1], t), mix(a[2], b[2], t)];
    if (a[0] === 4) return [4, a[1], mixArr(a[2], b[2], t), a[3], a[4]];
    return [a[0], mixArr(a[1], b[1], t), a[2], a[3].map((s, i) => { const q = b[3][i] || s; return [mix(s[0], q[0], t), mixRgb(s[1], q[1], t), mix(s[2], q[2], t)]; }), mix(a[4], b[4], t)];
};
R.morphEntries = (sym, ratio) => {
    const t = ratio / 65535;
    const cache = sym.$m || (sym.$m = new Map());
    if (cache.has(ratio)) return cache.get(ratio);
    const list = sym.d.map(([f, [k, s, e], l]) => {
        const p = new Path2D(); let i = 0; const n = () => { const v = mix(s[i], e[i], t); i++; return v; };
        let x0 = 0, y0 = 0, x, y;
        for (const o of k) {
            if (o === 'M') { x0 = x = n(); y0 = y = n(); p.moveTo(x, y); } else if (o === 'L') { x = n(); y = n(); p.lineTo(x, y); } else { const a = n(), b = n(); x = n(); y = n(); p.quadraticCurveTo(a, b, x, y); }
            if (x === x0 && y === y0 && o !== 'M') p.closePath();
        }
        if (f) return { f: mixFill(f, t), p, u: 0.05 };
        return { s: [mix(l[0][0], l[1][0], t), mixFill([l[0][1], l[1][1]], t), l[0][2], l[0][3], l[0][4], l[0][5]], p, u: 0.05 };
    });
    if (cache.size > 64) cache.clear();
    cache.set(ratio, list);
    return list;
};

// ---- flash.display.Graphics

class Graphics extends $.Obj {
    constructor() { super(); this.$o = null; this.$list = []; this.$f = this.$s = null; this.$b = null; this.$x = this.$y = 0; }
    $chg() { if (this.$o) this.$o.$inv(); }
    clear() { this.$list = []; this.$f = this.$s = null; this.$b = null; this.$x = this.$y = 0; this.$chg(); }
    // Le remplissage doit passer sous le trait : il est ajoute en premier
    $start(f) { this.$f = f ? { f, p: new Path2D(), u: 1 } : null; if (this.$f) this.$list.push(this.$f); if (this.$s) this.$line(this.$s.s); if (this.$f) this.$f.p.moveTo(this.$x, this.$y); }
    $line(s) { this.$s = s ? { s, p: new Path2D(), u: 1 } : null; if (this.$s) { this.$list.push(this.$s); this.$s.p.moveTo(this.$x, this.$y); } }
    beginFill(c, a = 1) { this.$start([0, c & 0xffffff, a * 255]); }
    $grad(type, colors, alphas, ratios, m, spread, focal) {
        const mm = m ? m.$arr : [0.122, 0, 0, 0.122, 100, 100];
        return [type === 'radial' ? 2 : 1, mm, { reflect: 1, repeat: 2 }[spread] || 0, colors.map((c, i) => [ratios[i], c, alphas[i] * 255]), focal || 0];
    }
    beginGradientFill(t, c, a, r, m = null, s = 'pad', i = 'rgb', f = 0) { this.$start(this.$grad(t, c, a, r, m, s, f)); }
    beginBitmapFill(b, m = null, repeat = true, smooth = false) { this.$start([4, b, m ? m.$arr : [1, 0, 0, 1, 0, 0], repeat, smooth]); }
    endFill() { this.$f = null; this.$chg(); }
    lineStyle(w = NaN, c = 0, a = 1, hint = false, scale = 'normal', caps = null, joints = null, miter = 3) {
        if (w !== w || w === undefined || w === null) { this.$s = null; return; }
        this.$line([w, [0, c & 0xffffff, a * 255], caps === 'none' ? 1 : caps === 'square' ? 2 : 0, joints === 'bevel' ? 1 : joints === 'miter' ? 2 : 0, miter, scale === 'none' ? 3 : 0]);
    }
    lineGradientStyle(t, c, a, r, m = null, s = 'pad', i = 'rgb', f = 0) { if (this.$s) this.$line([this.$s.s[0], this.$grad(t, c, a, r, m, s, f), ...this.$s.s.slice(2)]); }
    $ext(x, y) {
        const h = this.$s ? this.$s.s[0] / 2 : 0, b = this.$b;
        if (!b) this.$b = [x - h, y - h, x + h, y + h];
        else { if (x - h < b[0]) b[0] = x - h; if (y - h < b[1]) b[1] = y - h; if (x + h > b[2]) b[2] = x + h; if (y + h > b[3]) b[3] = y + h; }
    }
    $each(f) { if (this.$f) f(this.$f.p); if (this.$s) f(this.$s.p); this.$chg(); }
    moveTo(x, y) { this.$each((p) => p.moveTo(x, y)); this.$x = x; this.$y = y; }
    lineTo(x, y) { this.$ext(this.$x, this.$y); this.$ext(x, y); this.$each((p) => p.lineTo(x, y)); this.$x = x; this.$y = y; }
    curveTo(cx, cy, x, y) {
        this.$ext(this.$x, this.$y); this.$ext(x, y); this.$ext((this.$x + 2 * cx + x) / 4, (this.$y + 2 * cy + y) / 4);
        this.$each((p) => p.quadraticCurveTo(cx, cy, x, y)); this.$x = x; this.$y = y;
    }
    cubicCurveTo(a, b, c, d, x, y) { this.$ext(this.$x, this.$y); this.$ext(x, y); this.$each((p) => p.bezierCurveTo(a, b, c, d, x, y)); this.$x = x; this.$y = y; }
    drawRect(x, y, w, h) { this.$ext(x, y); this.$ext(x + w, y + h); this.$each((p) => p.rect(x, y, w, h)); this.$x = x; this.$y = y; }
    drawRoundRect(x, y, w, h, ew, eh = NaN) { this.$ext(x, y); this.$ext(x + w, y + h); const r = Math.max(0, Math.min(ew / 2, w / 2, h / 2)); this.$each((p) => p.roundRect(x, y, w, h, r)); }
    drawRoundRectComplex(x, y, w, h, a, b, c, d) { this.$ext(x, y); this.$ext(x + w, y + h); this.$each((p) => p.roundRect(x, y, w, h, [a, b, d, c])); }
    drawEllipse(x, y, w, h) { this.$ext(x, y); this.$ext(x + w, y + h); this.$each((p) => { p.moveTo(x + w, y + h / 2); p.ellipse(x + w / 2, y + h / 2, Math.abs(w / 2), Math.abs(h / 2), 0, 0, Math.PI * 2); }); }
    drawCircle(x, y, r) { this.drawEllipse(x - r, y - r, 2 * r, 2 * r); }
    copyFrom(g) { this.$list = g.$list.slice(); this.$b = g.$b && g.$b.slice(); this.$f = this.$s = null; this.$chg(); }
}
$.def('flash.display.Graphics', Graphics);
$.Graphics = Graphics;

// ---- Filtres

const FL = 'flash.filters.';
const mkFilter = (name, kind, defs) => $.def(FL + name, class extends (root.flash$filters$BitmapFilter || $.Obj) {
    constructor() { super(); for (const [k, v] of defs) this[k] = v; this.$k = kind; }
    $ctor(...a) { defs.forEach(([k], i) => { if (a[i] !== undefined) this[k] = a[i]; }); }
    clone() { return $.n(this.constructor, ...defs.map(([k]) => this[k])); }
});
$.def(FL + 'BitmapFilter', class BitmapFilter extends $.Obj {});
mkFilter('BlurFilter', 'blur', [['blurX', 4], ['blurY', 4], ['quality', 1]]);
mkFilter('GlowFilter', 'glow', [['color', 0xff0000], ['alpha', 1], ['blurX', 6], ['blurY', 6], ['strength', 2], ['quality', 1], ['inner', false], ['knockout', false]]);
mkFilter('DropShadowFilter', 'shadow', [['distance', 4], ['angle', 45], ['color', 0], ['alpha', 1], ['blurX', 4], ['blurY', 4], ['strength', 1], ['quality', 1], ['inner', false], ['knockout', false], ['hideObject', false]]);
mkFilter('BevelFilter', 'bevel', [['distance', 4], ['angle', 45], ['highlightColor', 0xffffff], ['highlightAlpha', 1], ['shadowColor', 0], ['shadowAlpha', 1], ['blurX', 4], ['blurY', 4], ['strength', 1], ['quality', 1], ['type', 'inner'], ['knockout', false]]);
mkFilter('GradientGlowFilter', 'gradglow', [['distance', 4], ['angle', 45], ['colors', null], ['alphas', null], ['ratios', null], ['blurX', 4], ['blurY', 4], ['strength', 1], ['quality', 1], ['type', 'inner'], ['knockout', false]]);
mkFilter('ColorMatrixFilter', 'matrix', [['matrix', [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0]]]);
mkFilter('DisplacementMapFilter', 'displace', [['mapBitmap', null], ['mapPoint', null], ['componentX', 0], ['componentY', 0], ['scaleX', 0], ['scaleY', 0], ['mode', 'wrap'], ['color', 0], ['alpha', 0]]);
$.enums('flash.filters.BitmapFilterQuality', { LOW: 1, MEDIUM: 2, HIGH: 3 });
const FCLASS = { blur: 'BlurFilter', glow: 'GlowFilter', shadow: 'DropShadowFilter', bevel: 'BevelFilter', gradglow: 'GradientGlowFilter', matrix: 'ColorMatrixFilter' };
R.filters = (list) => list.map(([k, ...a]) => $.n(root['flash$filters$' + FCLASS[k]], ...a));

// Flou par moyennes glissantes sur une composante (proche de celui de Flash)
function boxBlur(src, w, h, rx, ry, q) {
    let a = src, b = new Float32Array(src.length);
    const pass = (n, lines, step, stride, size) => {
        if (size <= 1) return false;
        const r = (size - 1) / 2, k = Math.floor(r), fr = r - k, d = 1 / size;
        for (let l = 0; l < lines; l++) {
            const o = l * stride; let s = 0;
            for (let i = 0; i <= k && i < n; i++) s += a[o + i * step];
            for (let i = 0; i < n; i++) {
                const e1 = i + k + 1 < n ? a[o + (i + k + 1) * step] : 0, e0 = i - k - 1 >= 0 ? a[o + (i - k - 1) * step] : 0;
                b[o + i * step] = (s + fr * (e1 + e0)) * d;
                s += e1 - (i - k >= 0 ? a[o + (i - k) * step] : 0);
            }
        }
        return true;
    };
    for (let i = 0; i < q; i++) {
        if (pass(w, h, 1, w, rx)) [a, b] = [b, a];
        if (pass(h, w, w, 1, ry)) [a, b] = [b, a];
    }
    return a;
}
const margin = (f, s) => {
    const q = Math.max(1, f.quality | 0), bx = (f.blurX || 0) * s, by = (f.blurY || 0) * s, d = (f.distance || 0) * s;
    if (f.$k === 'matrix') return [0, 0];
    if (f.$k === 'displace') return [Math.abs(f.scaleX) / 2, Math.abs(f.scaleY) / 2];
    return [Math.ceil(bx / 2 * q + d) + 1, Math.ceil(by / 2 * q + d) + 1];
};
R.margin = (fs, s = 1) => { let x = 0, y = 0; for (const f of fs) { const m = margin(f, s); x += m[0]; y += m[1]; } return [x, y]; };

// Applique un filtre a des pixels (RGBA non premultiplies)
function applyFilter(img, f, s) {
    const w = img.width, h = img.height, p = img.data, n = w * h;
    const q = Math.max(1, Math.min(15, f.quality | 0));
    if (f.$k === 'matrix') {
        const m = f.matrix;
        for (let i = 0; i < p.length; i += 4) {
            const r = p[i], g = p[i + 1], b = p[i + 2], a = p[i + 3];
            for (let k = 0; k < 4; k++) p[i + k] = m[k * 5] * r + m[k * 5 + 1] * g + m[k * 5 + 2] * b + m[k * 5 + 3] * a + m[k * 5 + 4];
        }
        return;
    }
    if (f.$k === 'blur') {
        if (f.blurX * s <= 1 && f.blurY * s <= 1) return;
        const ch = [0, 1, 2, 3].map(() => new Float32Array(n));
        for (let i = 0, j = 0; i < n; i++, j += 4) { const a = p[j + 3]; ch[3][i] = a; const k = a / 255; ch[0][i] = p[j] * k; ch[1][i] = p[j + 1] * k; ch[2][i] = p[j + 2] * k; }
        const o = ch.map((c) => boxBlur(c, w, h, f.blurX * s, f.blurY * s, q));
        for (let i = 0, j = 0; i < n; i++, j += 4) { const a = o[3][i], k = a > 0 ? 255 / a : 0; p[j] = o[0][i] * k; p[j + 1] = o[1][i] * k; p[j + 2] = o[2][i] * k; p[j + 3] = a; }
        return;
    }
    if (f.$k === 'displace') {
        const src = p.slice(), map = f.mapBitmap && f.mapBitmap.$data(); if (!map) return;
        const ox = f.mapPoint ? f.mapPoint.x : 0, oy = f.mapPoint ? f.mapPoint.y : 0, sh = { 1: 0, 2: 1, 4: 2, 8: 3 };
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
            const mx = x - ox | 0, my = y - oy | 0; if (mx < 0 || my < 0 || mx >= map.width || my >= map.height) continue;
            const k = (my * map.width + mx) * 4;
            let a = x + ((map.data[k + (sh[f.componentX] || 0)] - 128) * f.scaleX / 256) | 0, b = y + ((map.data[k + (sh[f.componentY] || 0)] - 128) * f.scaleY / 256) | 0;
            if (f.mode === 'wrap') { a = (a % w + w) % w; b = (b % h + h) % h; } else { a = Math.max(0, Math.min(w - 1, a)); b = Math.max(0, Math.min(h - 1, b)); }
            for (let c = 0; c < 4; c++) p[(y * w + x) * 4 + c] = src[(b * w + a) * 4 + c];
        }
        return;
    }
    // lueur, ombre, biseau
    const al = new Float32Array(n);
    const bl = (inner) => { for (let i = 0; i < n; i++) al[i] = inner ? 255 - p[i * 4 + 3] : p[i * 4 + 3]; return boxBlur(al.slice(), w, h, f.blurX * s, f.blurY * s, q); };
    const ang = (f.angle || 0) * Math.PI / 180, dist = (f.distance || 0) * s;
    const dx = Math.round(Math.cos(ang) * dist), dy = Math.round(Math.sin(ang) * dist);
    const at = (b, x, y, out) => (x < 0 || y < 0 || x >= w || y >= h ? out : b[y * w + x]);
    // pose une couleur sous (ou dans) l'objet
    const over = (j, R1, G1, B1, A1, inner, knock, hide) => {
        const a = p[j + 3] / 255;
        const sa = inner ? A1 * a : A1 * (1 - a);
        const base = knock || hide ? 0 : a;
        const under = hide && !inner ? A1 : sa;
        const ra = inner ? (knock ? sa : a) : base + under;
        if (ra <= 0) { p[j + 3] = 0; return; }
        const bw = inner ? (knock ? 0 : a - sa) : base;
        const cw = inner ? sa : under;
        p[j] = (p[j] * bw + R1 * cw) / ra; p[j + 1] = (p[j + 1] * bw + G1 * cw) / ra; p[j + 2] = (p[j + 2] * bw + B1 * cw) / ra; p[j + 3] = ra * 255;
    };
    if (f.$k === 'glow' || f.$k === 'shadow') {
        const inner = !!f.inner, b = bl(inner), c = f.color, r1 = c >> 16 & 255, g1 = c >> 8 & 255, b1 = c & 255;
        for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
            const v = f.$k === 'shadow' ? at(b, x - dx, y - dy, inner ? 255 : 0) : b[i];
            const A = Math.min(1, v / 255 * f.strength) * f.alpha;
            if (A > 0 || f.knockout || f.hideObject) over(i * 4, r1, g1, b1, A, inner, f.knockout, f.hideObject);
        }
        return;
    }
    const b = bl(false), src = p.slice();
    const type = f.type, grad = f.$k === 'gradglow';
    const pick = (t) => {
        const rt = f.ratios; let i = 0; while (i < rt.length - 1 && rt[i + 1] < t) i++;
        const j = Math.min(i + 1, rt.length - 1), k = rt[j] > rt[i] ? Math.max(0, Math.min(1, (t - rt[i]) / (rt[j] - rt[i]))) : 0;
        return [mixRgb(f.colors[i], f.colors[j], k), mix(f.alphas[i], f.alphas[j], k)];
    };
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
        const j = i * 4, a0 = src[j + 3] / 255; let col, A;
        if (grad) [col, A] = pick(Math.min(255, at(b, x - dx, y - dy, 0) * f.strength));
        else {
            const d = (at(b, x + dx, y + dy, 0) - at(b, x - dx, y - dy, 0)) / 255 * f.strength;
            if (d > 0) { col = f.shadowColor; A = Math.min(1, d) * f.shadowAlpha; col = f.highlightColor; A = Math.min(1, d) * f.highlightAlpha; } else { col = f.shadowColor; A = Math.min(1, -d) * f.shadowAlpha; }
        }
        if (type === 'inner') A *= a0; else if (type === 'outer') A *= 1 - a0;
        const base = f.knockout ? 0 : a0, ra = A + base * (1 - A);
        if (ra <= 0) { p[j + 3] = 0; continue; }
        const m = base * (1 - A);
        p[j] = ((col >> 16 & 255) * A + src[j] * m) / ra; p[j + 1] = ((col >> 8 & 255) * A + src[j + 1] * m) / ra; p[j + 2] = ((col & 255) * A + src[j + 2] * m) / ra; p[j + 3] = ra * 255;
    }
}
R.applyFilter = applyFilter;

// ---- Rendu d'un objet et de ses enfants

const GCO = { multiply: 'multiply', screen: 'screen', lighten: 'lighten', darken: 'darken', difference: 'difference', add: 'lighter', subtract: 'difference', overlay: 'overlay', hardlight: 'hard-light', erase: 'destination-out', alpha: 'destination-in', invert: 'difference' };

// Limites a l'ecran d'un objet
R.devBounds = (o, m) => o.$bounds(m, true);

const needsLayer = (o) => o.$ch && o.$ch.some((c) => c.$blend === 'erase' || c.$blend === 'alpha');

R.draw = (x, o, pm, pc) => {
    if (!o.$vis || o.$isMask) return;
    const m = mul(pm, o.$m), c = o.$cx === $.cid ? pc : cmul(pc, o.$cx);
    if (c[3] <= 0 && c[7] <= 0) return;
    R.drawAt(x, o, m, c);
};

R.drawAt = (x, o, m, c) => {
    const fl = o.$filters, bl = o.$blend;
    const cw = x.canvas.width, chh = x.canvas.height;
    const heavy = o.$ch ? o.$ch.length > 0 : true;
    let b = null;
    if (fl || (bl !== 'normal' && bl !== 'layer') || o.$cache || heavy) {
        b = R.devBounds(o, m);
        if (!b) return;
        const mg = fl ? R.margin(fl, scaleOf(m)) : [2, 2];
        if (b[0] - mg[0] > cw || b[1] - mg[1] > chh || b[2] + mg[0] < 0 || b[3] + mg[1] < 0) return;
    }
    if (o.$mask && o.$mask !== o) {
        const k = o.$mask;
        // le masque garde sa propre place dans l'arbre
        const mm = mul(mul(m, inv(o.$world())), k.$world());
        withMask(x, k, mm, (y) => inner(y, o, m, c, b, fl, bl));
        return;
    }
    inner(x, o, m, c, b, fl, bl);
};
const scaleOf = (m) => Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2])) || 1;

function inner(x, o, m, c, b, fl, bl) {
    if (o.$scroll) {
        const r = o.$scroll;
        x.save(); x.setTransform(...m); x.beginPath(); x.rect(0, 0, r.width, r.height); x.clip();
        m = mul(m, [1, 0, 0, 1, -r.x, -r.y]);
        plain(x, o, m, c); x.restore();
        return;
    }
    if (fl || o.$cache) { cached(x, o, m, c, b, fl, bl); return; }
    if (bl === 'normal' || (bl === 'layer' && ((c[3] === 1 && !c[7]) || !o.$ch) && !needsLayer(o))) { plain(x, o, m, c); return; }
    // groupe : dessine a part puis fusionne
    const x0 = Math.max(0, Math.floor(b ? b[0] : 0) - 1), y0 = Math.max(0, Math.floor(b ? b[1] : 0) - 1);
    const x1 = Math.min(x.canvas.width, Math.ceil(b ? b[2] : x.canvas.width) + 1), y1 = Math.min(x.canvas.height, Math.ceil(b ? b[3] : x.canvas.height) + 1);
    const w = x1 - x0, h = y1 - y0;
    if (w <= 0 || h <= 0) return;
    const t = borrow(w, h), tx = t.getContext('2d');
    const layer = bl === 'layer';
    let cc = c, ga = 1;
    if (layer) { ga = alphaOf(c); cc = [c[0], c[1], c[2], 1, c[4], c[5], c[6], 0]; }
    plain(tx, o, [m[0], m[1], m[2], m[3], m[4] - x0, m[5] - y0], cc);
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.globalAlpha = ga; x.globalCompositeOperation = GCO[bl] || 'source-over';
    x.drawImage(t, 0, 0, w, h, x0, y0, w, h);
    x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    release(t);
}

// Objet filtre ou garde en image : recalcule seulement si son contenu, son echelle ou sa couleur change
function cached(x, o, m, c, b, fl, bl) {
    const s = scaleOf(m), mg = fl ? R.margin(fl, s) : [1, 1];
    const key = o.$cc;
    const fx = m[4] - Math.floor(m[4]), fy = m[5] - Math.floor(m[5]);
    let k = key;
    const big = (b[2] - b[0]) * (b[3] - b[1]) > 4e6;
    if (!k || k.v !== o.$v || k.a !== m[0] || k.b !== m[1] || k.c !== m[2] || k.d !== m[3] || !sameCx(k.cx, c) || (k.clip && (k.tx !== m[4] || k.ty !== m[5]))) {
        let x0 = Math.floor(b[0] - mg[0]), y0 = Math.floor(b[1] - mg[1]), x1 = Math.ceil(b[2] + mg[0]), y1 = Math.ceil(b[3] + mg[1]);
        if (big) { x0 = Math.max(-mg[0], x0) | 0; y0 = Math.max(-mg[1], y0) | 0; x1 = Math.min(x.canvas.width + mg[0], x1) | 0; y1 = Math.min(x.canvas.height + mg[1], y1) | 0; }
        const w = x1 - x0, h = y1 - y0;
        if (w <= 0 || h <= 0) return;
        const cv = k && k.cv.width === w && k.cv.height === h ? k.cv : R.canvas(w, h);
        const y = cv.getContext('2d', fl ? { willReadFrequently: true } : undefined);
        y.setTransform(1, 0, 0, 1, 0, 0); y.clearRect(0, 0, w, h);
        plain(y, o, [m[0], m[1], m[2], m[3], m[4] - x0, m[5] - y0], c);
        if (fl) {
            const img = y.getImageData(0, 0, w, h);
            for (const f of fl) applyFilter(img, f, s);
            y.putImageData(img, 0, 0);
        }
        k = o.$cc = { cv, v: o.$v, a: m[0], b: m[1], c: m[2], d: m[3], cx: c, ox: x0 - m[4], oy: y0 - m[5], clip: big, tx: m[4], ty: m[5] };
    }
    fx; fy;
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.globalCompositeOperation = GCO[bl] || 'source-over';
    x.drawImage(k.cv, Math.round(m[4] + k.ox), Math.round(m[5] + k.oy));
    x.globalCompositeOperation = 'source-over';
}

// Contenu de l'objet, sans ses effets
function plain(x, o, m, c) {
    o.$paint(x, m, c);
    const ch = o.$ch;
    if (!ch) return;
    for (let i = 0; i < ch.length; i++) {
        const k = ch[i];
        if (k.$clip) {
            let j = i + 1;
            while (j < ch.length && ch[j].$depth !== undefined && ch[j].$depth <= k.$clip) j++;
            if (j > i + 1) { const from = i + 1, to = j; withMask(x, k, mul(m, k.$m), (y) => { for (let q = from; q < to; q++) R.draw(y, ch[q], m, c); }); }
            i = j - 1;
        } else R.draw(x, k, m, c);
    }
}
R.plain = plain;

// Masque reduit a un seul contour : simple decoupe
function simpleMask(o, m) {
    if (o.$ch) {
        const g = o.$g && o.$g.$list.length ? 1 : 0;
        if (o.$ch.length + g !== 1) return null;
        if (!g) return o.$ch[0].$clip || o.$ch[0].$mask ? null : simpleMask(o.$ch[0], mul(m, o.$ch[0].$m));
        return o.$g.$list.length === 1 && o.$g.$list[0].f ? [o.$g.$list[0], m] : null;
    }
    const l = o.$entries && o.$entries();
    return l && l.length === 1 && l[0].f ? [l[0], m] : null;
}
function withMask(x, k, m, draw) {
    const s = simpleMask(k, m);
    if (s) {
        const [e, t] = s, u = e.u;
        x.save(); x.setTransform(t[0] * u, t[1] * u, t[2] * u, t[3] * u, t[4], t[5]); x.clip(e.p, 'evenodd');
        draw(x); x.restore();
        return;
    }
    const w = x.canvas.width, h = x.canvas.height;
    const a = borrow(w, h), b = borrow(w, h);
    const ax = a.getContext('2d'), bx = b.getContext('2d');
    draw(ax); plain(bx, k, m, $.cid);
    ax.setTransform(1, 0, 0, 1, 0, 0); ax.globalCompositeOperation = 'destination-in'; ax.globalAlpha = 1; ax.drawImage(b, 0, 0);
    ax.globalCompositeOperation = 'source-over';
    x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(a, 0, 0);
    release(a); release(b);
}

// ---- flash.display.BitmapData

class BitmapData extends $.Obj {
    constructor() { super(); this.$w = 0; this.$h = 0; this.transparent = true; this.$cv = null; this.$img = null; this.$pd = false; this.$pv = 0; this.$own = null; }
    $ctor(w, h, transparent = true, fill = 0xffffffff) {
        if (this.$cv) return; // image d'un symbole
        w |= 0; h |= 0;
        if (w <= 0 || h <= 0 || w > 16384 || h > 16384) { const e = new RangeError('Error #2015: BitmapData non valide.'); e.errorID = 2015; throw e; }
        this.$w = w; this.$h = h; this.transparent = !!transparent; this.$cv = R.canvas(w, h);
        this.$opts = undefined;
        fill = transparent ? fill >>> 0 : (fill | 0xff000000) >>> 0;
        if (fill >>> 24) { const x = this.$ctx(); x.fillStyle = argb(fill); x.fillRect(0, 0, w, h); }
    }
    $pre() { const s = this.constructor.$sym; if (s) { const i = s.swf.source(s.id); if (i) { this.$cv = i; this.$w = i.width; this.$h = i.height; this.$shared = true; } } }
    static $of(cv) { const b = new BitmapData(); b.$cv = cv; b.$w = cv.width; b.$h = cv.height; return b; }
    // Canvas a jour ; image des pixels a jour
    $cvs() { if (this.$pd) { this.$ctx0().putImageData(this.$img, 0, 0); this.$pd = false; } return this.$cv; }
    $own1() { if (this.$shared) { const c = R.canvas(this.$w, this.$h); c.getContext('2d').drawImage(this.$cv, 0, 0); this.$cv = c; this.$shared = false; } }
    $ctx0() { this.$own1(); return this.$cv.getContext('2d'); }
    $ctx() { this.$own1(); this.$cvs(); this.$img = null; this.$pv++; this.$chg(); const x = this.$cv.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; return x; }
    $data() { if (!this.$img) { this.$own1(); this.$img = this.$cv.getContext('2d').getImageData(0, 0, this.$w, this.$h); this.$u = null; } return this.$img; }
    $wr() { const d = this.$data(); this.$pd = true; this.$pv++; this.$chg(); return d; }
    $u32() { const d = this.$data(); return this.$u || (this.$u = new Uint32Array(d.data.buffer)); }
    $chg() { if (this.$own) for (const o of this.$own) o.$inv(); }
    get width() { return this.$w; }
    get height() { return this.$h; }
    get rect() { return $.rect(0, 0, this.$w, this.$h); }
    dispose() { this.$cv = R.canvas(1, 1); this.$img = null; this.$pd = false; this.$w = this.$h = 0; this.$shared = false; this.$pv++; this.$chg(); }
    clone() { const b = BitmapData.$of(R.canvas(this.$w, this.$h)); b.$cv.getContext('2d').drawImage(this.$cvs(), 0, 0); b.transparent = this.transparent; return b; }
    lock() {} unlock() {}
    getPixel32(x, y) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.$w || y >= this.$h) return 0; const v = this.$u32()[y * this.$w + x]; return (v & 0xff00ff00 | (v & 255) << 16 | v >>> 16 & 255) >>> 0; }
    getPixel(x, y) { return this.getPixel32(x, y) & 0xffffff; }
    setPixel32(x, y, c) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.$w || y >= this.$h) return; this.$wr(); if (!this.transparent) c |= 0xff000000; this.$u32()[y * this.$w + x] = c & 0xff00ff00 | (c & 255) << 16 | c >>> 16 & 255; }
    setPixel(x, y, c) { this.setPixel32(x, y, (this.getPixel32(x, y) & 0xff000000) | (c & 0xffffff)); }
    fillRect(r, c) { const x = this.$ctx(); x.clearRect(r.x, r.y, r.width, r.height); if (!this.transparent) c |= 0xff000000; if (c >>> 24) { x.fillStyle = argb(c >>> 0); x.fillRect(r.x, r.y, r.width, r.height); } }
    floodFill(x, y, c) {
        const u = this.$u32(), w = this.$w, h = this.$h, from = u[y * w + x], to = c & 0xff00ff00 | (c & 255) << 16 | c >>> 16 & 255;
        if (from === to >>> 0) return; this.$wr();
        const st = [y * w + x];
        while (st.length) { const i = st.pop(); if (u[i] !== from) continue; u[i] = to; const q = i % w; if (q) st.push(i - 1); if (q < w - 1) st.push(i + 1); if (i >= w) st.push(i - w); if (i < w * (h - 1)) st.push(i + w); }
    }
    copyPixels(src, r, pt, abmp = null, apt = null, merge = false) {
        let s = src.$cvs();
        if (abmp) { const t = R.canvas(r.width, r.height), tx = t.getContext('2d'); tx.drawImage(s, -r.x, -r.y); tx.globalCompositeOperation = 'destination-in'; tx.drawImage(abmp.$cvs(), apt ? -apt.x : 0, apt ? -apt.y : 0); s = t; r = $.rect(0, 0, r.width, r.height); }
        if (src === this) { const t = R.canvas(this.$w, this.$h); t.getContext('2d').drawImage(s, 0, 0); s = t; }
        const c = r.intersection($.rect(0, 0, s.width, s.height)); if (c.isEmpty()) return;
        const x = this.$ctx(), dx = Math.floor(pt.x + c.x - r.x), dy = Math.floor(pt.y + c.y - r.y), w = c.width | 0, h = c.height | 0;
        if (w <= 0 || h <= 0) return;
        if (!merge && src.transparent) x.clearRect(dx, dy, w, h);
        if (!this.transparent && !merge) { x.fillStyle = '#000'; x.fillRect(dx, dy, w, h); }
        x.drawImage(s, c.x | 0, c.y | 0, w, h, dx, dy, w, h);
    }
    copyChannel(src, r, pt, from, to) {
        const s = src.$data(), sw = s.width, sd = src === this ? s.data.slice() : s.data, d = this.$wr(), k = { 1: 0, 2: 1, 4: 2, 8: 3 }, a = k[from], b = k[to];
        for (let y = 0; y < r.height; y++) for (let x = 0; x < r.width; x++) {
            const sx = r.x + x | 0, sy = r.y + y | 0, dx = pt.x + x | 0, dy = pt.y + y | 0;
            if (sx < 0 || sy < 0 || sx >= sw || sy >= s.height || dx < 0 || dy < 0 || dx >= this.$w || dy >= this.$h) continue;
            d.data[(dy * this.$w + dx) * 4 + b] = sd[(sy * sw + sx) * 4 + a];
        }
    }
    colorTransform(r, ct) {
        const c = ct.$c, d = this.$wr().data, w = this.$w;
        const x1 = Math.min(w, r.right), y1 = Math.min(this.$h, r.bottom);
        for (let y = Math.max(0, r.y | 0); y < y1; y++) for (let x = Math.max(0, r.x | 0); x < x1; x++) { const i = (y * w + x) * 4; for (let k = 0; k < 4; k++) d[i + k] = d[i + k] * c[k] + c[k + 4]; }
        if (!this.transparent) for (let i = 3; i < d.length; i += 4) d[i] = 255;
    }
    applyFilter(src, r, pt, f) {
        const t = R.canvas(this.$w, this.$h), x = t.getContext('2d');
        x.drawImage(src.$cvs(), r.x, r.y, r.width, r.height, pt.x, pt.y, r.width, r.height);
        const img = x.getImageData(0, 0, t.width, t.height); applyFilter(img, f, 1); x.putImageData(img, 0, 0);
        const y = this.$ctx(); y.clearRect(pt.x, pt.y, r.width, r.height); y.drawImage(t, 0, 0);
        return 0;
    }
    draw(src, m = null, ct = null, blend = null, clip = null, smooth = false) {
        const x = this.$ctx(); x.save();
        if (clip) { x.beginPath(); x.rect(clip.x, clip.y, clip.width, clip.height); x.clip(); }
        const M = m ? m.$arr : [1, 0, 0, 1, 0, 0], c = ct ? ct.$c : $.cid;
        const bl = blend && blend !== 'normal' && blend !== 'layer' ? GCO[blend] : null;
        const paint = (y) => {
            if (src instanceof BitmapData) { y.setTransform(...M); y.globalAlpha = imgAlpha(c); y.imageSmoothingEnabled = !!smooth; y.drawImage(R.tint(src.$cvs(), c, src), 0, 0); y.globalAlpha = 1; }
            else { R.raw = !!$.stage && /^low$/i.test($.stage.quality); try { plain(y, src, M, c); } finally { R.raw = false; } }
        };
        if (bl || clip) {
            const t = borrow(this.$w, this.$h); paint(t.getContext('2d'));
            x.setTransform(1, 0, 0, 1, 0, 0); if (bl) x.globalCompositeOperation = bl; x.drawImage(t, 0, 0); release(t);
        } else paint(x);
        x.restore();
    }
    getPixels(r) {
        const b = new $.ByteArray(), u = this.$u32(); b.length = r.width * r.height * 4; const o = b.$b; let i = 0;
        for (let y = r.y; y < r.bottom; y++) for (let x = r.x; x < r.right; x++) { const v = u[y * this.$w + x]; o[i++] = v >>> 24; o[i++] = v & 255; o[i++] = v >> 8 & 255; o[i++] = v >> 16 & 255; }
        return b;
    }
    setPixels(r, b) { for (let y = r.y; y < r.bottom; y++) for (let x = r.x; x < r.right; x++) this.setPixel32(x, y, b.readUnsignedInt()); }
    hitTest(p1, th, o, p2 = null, th2 = 1) {
        const solid = (b, x, y, t) => (b.getPixel32(x, y) >>> 24) >= t;
        if (o instanceof BitmapData) {
            const dx = (p2 ? p2.x : 0) - p1.x | 0, dy = (p2 ? p2.y : 0) - p1.y | 0;
            for (let y = Math.max(0, dy); y < Math.min(this.$h, dy + o.$h); y++) for (let x = Math.max(0, dx); x < Math.min(this.$w, dx + o.$w); x++) if (solid(this, x, y, th) && solid(o, x - dx, y - dy, th2)) return true;
            return false;
        }
        if (o.width === undefined) return solid(this, o.x - p1.x, o.y - p1.y, th);
        const x1 = Math.min(this.$w, o.right - p1.x), y1 = Math.min(this.$h, o.bottom - p1.y);
        for (let y = Math.max(0, o.y - p1.y | 0); y < y1; y++) for (let x = Math.max(0, o.x - p1.x | 0); x < x1; x++) if (solid(this, x, y, th)) return true;
        return false;
    }
    getColorBoundsRect(mask, color, find = true) {
        let a = Infinity, b = Infinity, c = -1, d = -1;
        for (let y = 0; y < this.$h; y++) for (let x = 0; x < this.$w; x++) if (((this.getPixel32(x, y) & mask) >>> 0 === color >>> 0) === find) { if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y; }
        return c < 0 ? $.rect(0, 0, 0, 0) : $.rect(a, b, c - a + 1, d - b + 1);
    }
    threshold(src, r, pt, op, th, color = 0, mask = 0xffffffff, copy = false) {
        let n = 0; const T = (th & mask) >>> 0;
        for (let y = 0; y < r.height; y++) for (let x = 0; x < r.width; x++) {
            const p = src.getPixel32(r.x + x, r.y + y), v = (p & mask) >>> 0;
            const ok = op === '==' ? v === T : op === '!=' ? v !== T : op === '<' ? v < T : op === '<=' ? v <= T : op === '>' ? v > T : v >= T;
            if (ok) { this.setPixel32(pt.x + x, pt.y + y, color); n++; } else if (copy) this.setPixel32(pt.x + x, pt.y + y, p);
        }
        return n;
    }
    scroll(dx, dy) { const t = this.clone(), x = this.$ctx(); x.clearRect(0, 0, this.$w, this.$h); x.drawImage(t.$cv, 0, 0); x.clearRect(dx, dy, this.$w, this.$h); x.drawImage(t.$cv, dx, dy); }
    noise(seed, lo = 0, hi = 255, ch = 7, gray = false) {
        const d = this.$wr().data; let s = seed || 1; const rnd = () => { s = s * 16807 % 2147483647; return lo + s % (hi - lo + 1); };
        for (let i = 0; i < d.length; i += 4) { if (gray) d[i] = d[i + 1] = d[i + 2] = rnd(); else { d[i] = ch & 1 ? rnd() : 0; d[i + 1] = ch & 2 ? rnd() : 0; d[i + 2] = ch & 4 ? rnd() : 0; } d[i + 3] = ch & 8 ? rnd() : 255; }
    }
    // Turbulence de reference (celle de feTurbulence), pour retrouver exactement les memes nuages
    perlinNoise(bx, by, oct, seed, stitch, fractal, ch = 7, gray = false, offs = null) {
        const w = this.$w, h = this.$h, d = this.$wr().data, B = 256, PN = 4096;
        let s = seed | 0; if (s <= 0) s = -(s % 2147483646) + 1; if (s > 2147483646) s = 2147483646;
        const next = () => (s = s * 16807 % 2147483647);
        const lat = new Int32Array(B * 2 + 2), gx = [], gy = [];
        for (let k = 0; k < 4; k++) {
            gx.push(new Float64Array(B * 2 + 2)); gy.push(new Float64Array(B * 2 + 2));
            for (let i = 0; i < B; i++) {
                lat[i] = i;
                const x = (next() % (B + B) - B) / B, y = (next() % (B + B) - B) / B, l = Math.hypot(x, y) || 1;
                gx[k][i] = x / l; gy[k][i] = y / l;
            }
        }
        for (let i = B - 1; i > 0; i--) { const j = next() % B, t = lat[i]; lat[i] = lat[j]; lat[j] = t; }
        for (let i = 0; i < B + 2; i++) { lat[B + i] = lat[i]; for (let k = 0; k < 4; k++) { gx[k][B + i] = gx[k][i]; gy[k][B + i] = gy[k][i]; } }
        let fx = bx ? 1 / bx : 0, fy = by ? 1 / by : 0;
        if (stitch) {
            const fit = (f0, n) => { if (!f0) return 0; const lo = Math.floor(n * f0) / n, hi = Math.ceil(n * f0) / n; return f0 / lo < hi / f0 ? lo : hi; };
            fx = fit(fx, w); fy = fit(fy, h);
        }
        const sw = Math.floor(w * fx + 0.5), sh = Math.floor(h * fy + 0.5);
        for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) for (let c = 0; c < 4; c++) {
            if (gray ? c === 1 || c === 2 : !(ch & 1 << c)) { d[i + c] = gray && c < 3 ? d[i] : c === 3 ? 255 : 0; continue; }
            if (gray && c === 3 && !(ch & 8)) { d[i + 3] = 255; continue; }
            const X = gx[c], Y = gy[c];
            let v = 0, r = 1, W = sw, H = sh, wx = PN + sw, wy = PN + sh;
            for (let o = 0; o < oct; o++) {
                const of = offs && offs[o];
                const tx = (x + (of ? of.x : 0)) * fx * r + PN, ty = (y + (of ? of.y : 0)) * fy * r + PN;
                let x0 = Math.trunc(tx), y0 = Math.trunc(ty), x1 = x0 + 1, y1 = y0 + 1; const u0 = tx - x0, v0 = ty - y0, u1 = u0 - 1, v1 = v0 - 1;
                if (stitch) { if (x0 >= wx) x0 -= W; if (x1 >= wx) x1 -= W; if (y0 >= wy) y0 -= H; if (y1 >= wy) y1 -= H; }
                const p = lat[x0 & 255], q = lat[x1 & 255]; y0 &= 255; y1 &= 255;
                const b00 = lat[p + y0], b10 = lat[q + y0], b01 = lat[p + y1], b11 = lat[q + y1];
                const su = u0 * u0 * (3 - 2 * u0), sv = v0 * v0 * (3 - 2 * v0);
                const n0 = mix(u0 * X[b00] + v0 * Y[b00], u1 * X[b10] + v0 * Y[b10], su), n1 = mix(u0 * X[b01] + v1 * Y[b01], u1 * X[b11] + v1 * Y[b11], su);
                const n = mix(n0, n1, sv);
                v += (fractal ? n : Math.abs(n)) / r; r *= 2;
                W *= 2; H *= 2; wx = 2 * wx - PN; wy = 2 * wy - PN;
            }
            d[i + c] = Math.floor((fractal ? (v + 1) / 2 : v) * 255);
        }
    }
    encode(r, comp, out = null) {
        const c = R.canvas(r.width, r.height); c.getContext('2d').drawImage(this.$cvs(), -r.x, -r.y);
        const jpeg = comp && comp.quality !== undefined;
        const s = atob(c.toDataURL(jpeg ? 'image/jpeg' : 'image/png', jpeg ? comp.quality / 100 : undefined).split(',')[1]);
        const b = out || new $.ByteArray(); const p = b.$put(s.length); for (let i = 0; i < s.length; i++) b.$b[p + i] = s.charCodeAt(i); b.position = 0;
        return b;
    }
}
BitmapData.$if = ['flash$display$IBitmapDrawable'];
const argb = (c) => `rgba(${c >> 16 & 255},${c >> 8 & 255},${c & 255},${(c >>> 24) / 255})`;
$.def('flash.display.BitmapData', BitmapData);
$.BitmapData = BitmapData;
R.alphaOf = alphaOf; R.isId = isId;
$.enums('flash.display.BitmapDataChannel', { RED: 1, GREEN: 2, BLUE: 4, ALPHA: 8 });
const quality = (n, q) => $.def('flash.display.' + n, class extends $.Obj { constructor() { super(); if (q) this.quality = q; } $ctor(v = q) { if (q) this.quality = v; } });
quality('JPEGEncoderOptions', 80); quality('PNGEncoderOptions', 0);
$.enums('flash.display.BlendMode', { ADD: 'add', ALPHA: 'alpha', DARKEN: 'darken', DIFFERENCE: 'difference', ERASE: 'erase', HARDLIGHT: 'hardlight', INVERT: 'invert', LAYER: 'layer', LIGHTEN: 'lighten', MULTIPLY: 'multiply', NORMAL: 'normal', OVERLAY: 'overlay', SCREEN: 'screen', SUBTRACT: 'subtract' });
$.enums('flash.display.CapsStyle', { NONE: 'none', ROUND: 'round', SQUARE: 'square' });
$.enums('flash.display.JointStyle', { BEVEL: 'bevel', MITER: 'miter', ROUND: 'round' });
$.enums('flash.display.LineScaleMode', { NONE: 'none', NORMAL: 'normal', HORIZONTAL: 'horizontal', VERTICAL: 'vertical' });
$.enums('flash.display.GradientType', { LINEAR: 'linear', RADIAL: 'radial' });
$.enums('flash.display.SpreadMethod', { PAD: 'pad', REFLECT: 'reflect', REPEAT: 'repeat' });
$.enums('flash.display.InterpolationMethod', { RGB: 'rgb', LINEAR_RGB: 'linearRGB' });
$.enums('flash.display.PixelSnapping', { ALWAYS: 'always', AUTO: 'auto', NEVER: 'never' });
$.enums('flash.display.StageQuality', { BEST: 'best', HIGH: 'high', LOW: 'low', MEDIUM: 'medium' });
$.enums('flash.display.StageScaleMode', { EXACT_FIT: 'exactFit', NO_BORDER: 'noBorder', NO_SCALE: 'noScale', SHOW_ALL: 'showAll' });
$.enums('flash.display.StageAlign', { TOP: 'T', LEFT: 'L', RIGHT: 'R', BOTTOM: 'B', TOP_LEFT: 'TL', TOP_RIGHT: 'TR', BOTTOM_LEFT: 'BL', BOTTOM_RIGHT: 'BR' });
$.def('flash.display.IBitmapDrawable', class extends $.Obj {});
})(typeof window === 'undefined' ? globalThis : window);
