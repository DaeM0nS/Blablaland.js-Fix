/* Textes : TextField (HTML simple, liens, saisie, defilement) et textes fixes. */
(function (global) {
'use strict';
const $ = global.Bbl, root = $.root, R = $.R;

class TextFormat extends $.Obj {
    constructor() { super(); for (const k of KEYS) this[k] = null; }
    $ctor(...a) { KEYS.slice(0, 13).forEach((k, i) => { if (a[i] !== undefined) this[k] = a[i]; }); }
}
const KEYS = ['font', 'size', 'color', 'bold', 'italic', 'underline', 'url', 'target', 'align', 'leftMargin', 'rightMargin', 'indent', 'leading', 'letterSpacing', 'kerning', 'bullet', 'blockIndent', 'tabStops'];
$.def('flash.text.TextFormat', TextFormat);
$.enums('flash.text.TextFormatAlign', { LEFT: 'left', RIGHT: 'right', CENTER: 'center', JUSTIFY: 'justify' });
$.enums('flash.text.TextFieldAutoSize', { NONE: 'none', LEFT: 'left', RIGHT: 'right', CENTER: 'center' });
$.enums('flash.text.TextFieldType', { DYNAMIC: 'dynamic', INPUT: 'input' });
$.enums('flash.text.AntiAliasType', { NORMAL: 'normal', ADVANCED: 'advanced' });
$.enums('flash.text.GridFitType', { NONE: 'none', PIXEL: 'pixel', SUBPIXEL: 'subpixel' });
$.enums('flash.text.FontStyle', { REGULAR: 'regular', BOLD: 'bold', ITALIC: 'italic', BOLD_ITALIC: 'boldItalic' });

const fonts = new Map(); // polices integrees : nom -> variantes
class Font extends $.Obj {
    $pre() { const s = this.constructor.$sym; this.$f = s ? s.swf.sym[s.id] : null; if (this.$f) $.addFont(this.$f); }
    get fontName() { return this.$f ? this.$f.name : null; }
    get fontStyle() { return this.$f ? ['regular', 'bold', 'italic', 'boldItalic'][(this.$f.bold ? 1 : 0) + (this.$f.italic ? 2 : 0)] : 'regular'; }
    get fontType() { return 'embedded'; }
    hasGlyphs(s) { return !!this.$f && [...s].every((c) => this.$f.codes.includes(c)); }
    static registerFont(C) { $.n(C); }
    static enumerateFonts() { return []; }
}
$.def('flash.text.Font', Font);
$.addFont = (f) => { if (!f.codes) return; const l = fonts.get(f.name) || []; if (!l.includes(f)) l.push(f); fonts.set(f.name, l); };

class StyleSheet extends $.EventDispatcher {
    constructor() { super(); this.$s = {}; }
    getStyle(n) { return this.$s[n.toLowerCase()] ? { ...this.$s[n.toLowerCase()] } : {}; }
    setStyle(n, o) { if (o) this.$s[n.toLowerCase()] = { ...o }; else delete this.$s[n.toLowerCase()]; }
    get styleNames() { return Object.keys(this.$s); }
    clear() { this.$s = {}; }
    parseCSS(t) { t.replace(/([^{}]+)\{([^}]*)\}/g, (_, n, b) => { const o = {}; b.split(';').forEach((p) => { const i = p.indexOf(':'); if (i > 0) o[p.slice(0, i).trim().replace(/-(.)/g, (q, c) => c.toUpperCase())] = p.slice(i + 1).trim(); }); n.split(',').forEach((k) => this.setStyle(k.trim(), o)); return ''; }); }
}
$.def('flash.text.StyleSheet', StyleSheet);

const color = (v) => (typeof v === 'number' ? v : /^(#|0x)/i.test(v) ? parseInt(String(v).replace(/^(#|0x)/i, ''), 16) || 0 : null);
function styleTo(f, s) {
    if (!s) return f; f = { ...f };
    if (s.color !== undefined && s.color !== null) { const c = color(s.color); if (c !== null) f.color = c; }
    if (s.fontSize) f.size = parseFloat(s.fontSize);
    if (s.fontFamily) f.font = String(s.fontFamily).split(',')[0].trim();
    if (s.fontWeight) f.bold = s.fontWeight === 'bold';
    if (s.fontStyle) f.italic = s.fontStyle === 'italic';
    if (s.textDecoration) f.underline = s.textDecoration === 'underline';
    if (s.textAlign) f.align = s.textAlign;
    if (s.leading) f.leading = parseFloat(s.leading);
    if (s.letterSpacing) f.letterSpacing = parseFloat(s.letterSpacing);
    if (s.marginLeft) f.leftMargin = parseFloat(s.marginLeft);
    return f;
}

// HTML du lecteur Flash -> suites { s, f }
function fromHtml(html, base, css, multi) {
    const runs = []; let f = base; const st = [];
    const add = (s) => { if (s) runs.push({ s, f }); };
    const get = (n) => css && css.$s[n.toLowerCase()];
    const ends = () => { const l = runs[runs.length - 1]; return !l || l.s.endsWith('\r'); };
    const re = /<\s*(\/?)\s*([a-z][\w]*)((?:\s+[\w-]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*(\/?)>|([^<]+|<)/gi; let m;
    while ((m = re.exec(html))) {
        if (m[5] !== undefined) { add($.unent(m[5]).replace(/\r\n|\n/g, '\r')); continue; }
        const tag = m[2].toLowerCase();
        if (m[1]) {
            const i = st.map((q) => q.tag).lastIndexOf(tag);
            if (i >= 0) { if ((tag === 'p' || tag === 'li') && multi && !st[i].empty) { f = st[i].inner || f; add('\r'); } f = st[i].f; st.length = i; }
            continue;
        }
        const a = {}; m[3].replace(/([\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g, (_, k, x, y, z) => { a[k.toLowerCase()] = $.unent(x !== undefined ? x : y !== undefined ? y : z); return ''; });
        if (tag === 'br' || tag === 'sbr') { if (multi) add('\r'); continue; }
        const e = { tag, f }; let g = f;
        if (tag === 'li' && multi && !ends()) add('\r');
        g = styleTo(g, get(tag)); if (a.class) g = styleTo(g, get('.' + a.class)); else g = { ...g };
        if (tag === 'b') g.bold = true; else if (tag === 'i') g.italic = true; else if (tag === 'u') g.underline = true;
        else if (tag === 'font') {
            if (a.face) g.font = a.face; if (a.color) { const c = color(a.color); if (c !== null) g.color = c; } if (a.letterspacing) g.letterSpacing = +a.letterspacing;
            if (a.size) g.size = /^[+-]/.test(a.size) ? f.size + +a.size : +a.size;
        } else if (tag === 'a') { g.url = a.href || ''; g.target = a.target || ''; } else if (tag === 'p' || tag === 'div') { if (a.align) g.align = a.align.toLowerCase(); }
        else if (tag === 'li') g.bullet = true;
        else if (tag === 'textformat') { for (const [k, v] of [['leading', a.leading], ['leftMargin', a.leftmargin], ['rightMargin', a.rightmargin], ['indent', a.indent], ['blockIndent', a.blockindent]]) if (v !== undefined) g[k] = +v; }
        if (!m[4]) st.push(e);
        f = g; e.inner = g;
    }
    // le dernier paragraphe n'ajoute pas de ligne vide
    const l = runs[runs.length - 1];
    if (l && l.s.endsWith('\r') && /<\/(p|li)\s*>\s*(<\/[^>]*>\s*)*$/i.test(html)) { if (l.s === '\r') runs.pop(); else l.s = l.s.slice(0, -1); }
    return runs;
}

const GENERIC = { _sans: 'Arial, sans-serif', _serif: '"Times New Roman", serif', _typewriter: '"Courier New", monospace' };
const cssFont = (f) => {
    const n = String(f.font || 'Times New Roman'); const it = f.italic || /\bItalic\b/i.test(n), bo = f.bold || /\bBold\b/i.test(n);
    const fam = GENERIC[n] || `"${n.replace(/\s+(Bold|Italic|Regular)\b/gi, '').replace(/"/g, '')}", Arial, sans-serif`;
    return `${it ? 'italic ' : ''}${bo ? 'bold ' : ''}${f.size || 12}px ${fam}`;
};
const metrics = new Map();
function measure(f, emb) {
    const k = cssFont(f) + (emb ? '|' + emb.name + emb.bold + emb.italic : '');
    let m = metrics.get(k);
    if (!m) {
        const w = new Map();
        if (emb) {
            const s = (f.size || 12) / emb.em; const ix = emb.$ix || (emb.$ix = new Map([...emb.codes].map((c, i) => [c, i])));
            m = { asc: (emb.asc || emb.em * 0.9) * s, desc: (emb.desc || emb.em * 0.2) * s, w: (c) => { const i = ix.get(c); return i === undefined || !emb.adv ? (f.size || 12) * 0.5 : emb.adv[i] * s; }, emb, ix, s };
        } else {
            const x = R.scratch(), css = cssFont(f); x.font = css; const q = x.measureText('Ay');
            m = { css, asc: q.fontBoundingBoxAscent || f.size * 0.9, desc: q.fontBoundingBoxDescent || f.size * 0.22, w: (c) => { let v = w.get(c); if (v === undefined) { x.font = css; w.set(c, v = x.measureText(c).width); } return v; } };
        }
        metrics.set(k, m);
    }
    return m;
}
const embeddedFor = (f) => { const l = fonts.get(f.font); if (!l) return null; return l.find((q) => !!q.bold === !!f.bold && !!q.italic === !!f.italic) || l[0]; };
const glyphPath = (e, i) => { const g = e.$p || (e.$p = []); return g[i] || (g[i] = new Path2D(e.g[i])); };

const DEF = { font: 'Times New Roman', size: 12, color: 0, bold: false, italic: false, underline: false, url: '', target: '', align: 'left', leftMargin: 0, rightMargin: 0, indent: 0, leading: 0, letterSpacing: 0, kerning: false, bullet: false, blockIndent: 0, tabStops: null };

class TextField extends $.Interactive {
    constructor() {
        super();
        this.$w = 100; this.$hh = 100; this.$ox = 0; this.$oy = 0; this.$runs = []; this.$df = { ...DEF }; this.$lay = null; this.$type = 'dynamic'; this.$auto = 'none'; this.$wrap = false; this.$multi = false; this.$css = null; this.$htmlSrc = null;
        this.$sv = 1; this.$sh = 0; this.$border = false; this.$bg = false; this.$bgc = 0xffffff; this.$bc = 0; this.$sel = [0, 0]; this.$emb = false; this.$pw = false;
        this.selectable = true; this.maxChars = 0; this.restrict = null; this.condenseWhite = false; this.antiAliasType = 'normal'; this.gridFitType = 'pixel'; this.sharpness = 0; this.thickness = 0; this.mouseWheelEnabled = true; this.alwaysShowSelection = false; this.useRichTextClipboard = false; this.$link = null; this.$anchor = -1;
    }
    $build() {
        const s = this.$sym, f = s.font && this.$swf.sym[s.font];
        this.$ox = s.b[0]; this.$oy = s.b[1]; this.$w = s.b[2] - s.b[0]; this.$hh = s.b[3] - s.b[1];
        this.$wrap = !!s.wrap; this.$multi = !!s.multi; this.$pw = !!s.pass; this.$type = s.ro ? 'dynamic' : 'input'; this.selectable = !s.nosel; this.$border = this.$bg = !!s.border; this.maxChars = s.max || 0; this.$emb = !!s.outl;
        this.$auto = s.auto ? 'left' : 'none';
        if (f) { $.addFont(f); Object.assign(this.$df, { font: f.name, bold: !!f.bold, italic: !!f.italic }); }
        if (s.size) this.$df.size = s.size;
        if (s.color !== undefined) this.$df.color = s.color;
        if (s.align !== undefined) Object.assign(this.$df, { align: ['left', 'right', 'center', 'justify'][s.align], leftMargin: s.ml, rightMargin: s.mr, indent: s.ind, leading: s.lead });
        if (s.text) { if (s.html) this.htmlText = s.text; else this.text = s.text; }
    }
    $chg() { this.$lay = null; this.$inv(); }

    // ---- Contenu
    get text() { return this.$runs.map((r) => r.s).join(''); }
    set text(v) { v = $.str(v).replace(/\r\n|\n/g, '\r'); this.$htmlSrc = null; if (v === this.text && this.$runs.length < 2) { this.$runs = v ? [{ s: v, f: this.$df }] : []; } else this.$runs = v ? [{ s: v, f: this.$df }] : []; this.$chg(); this.$syncInput(); }
    get length() { return this.text.length; }
    get htmlText() {
        if (this.$htmlSrc !== null && this.$css) return this.$htmlSrc;
        return this.$paras().map((p) => `<P ALIGN="${(p[0] ? p[0].f.align : 'left').toUpperCase()}">` + p.map(({ s, f }) => {
            let t = $.ent(s); if (f.bold) t = `<B>${t}</B>`; if (f.italic) t = `<I>${t}</I>`; if (f.underline) t = `<U>${t}</U>`; if (f.url) t = `<A HREF="${$.ent(f.url)}" TARGET="${f.target || ''}">${t}</A>`;
            return `<FONT FACE="${f.font}" SIZE="${f.size}" COLOR="#${(f.color >>> 0).toString(16).padStart(6, '0').toUpperCase()}" LETTERSPACING="${f.letterSpacing || 0}" KERNING="0">${t}</FONT>`;
        }).join('') + '</P>').join('');
    }
    set htmlText(v) { v = $.str(v); this.$htmlSrc = v; this.$runs = fromHtml(v, this.$df, this.$css, this.$multi); this.$chg(); this.$syncInput(); }
    get styleSheet() { return this.$css; }
    set styleSheet(v) { this.$css = v; if (this.$htmlSrc !== null) this.htmlText = this.$htmlSrc; }
    appendText(s) { s = $.str(s).replace(/\r\n|\n/g, '\r'); const l = this.$runs[this.$runs.length - 1]; if (s) this.$runs.push({ s, f: l ? l.f : this.$df }); this.$htmlSrc = null; this.$chg(); this.$syncInput(); }
    replaceText(a, b, s) { const f = this.$at(a); const l = this.$cut(0, a); const r = this.$cut(b, this.length); this.$runs = [...l, ...(s ? [{ s: String(s).replace(/\n/g, '\r'), f }] : []), ...r]; this.$chg(); this.$syncInput(); }
    replaceSelectedText(s) { const [a, b] = this.$range(); this.replaceText(a, b, s); this.setSelection(a + s.length, a + s.length); }
    $cut(a, b) { const o = []; let i = 0; for (const r of this.$runs) { const x = Math.max(a, i), y = Math.min(b, i + r.s.length); if (y > x) o.push({ s: r.s.slice(x - i, y - i), f: r.f }); i += r.s.length; } return o; }
    $at(i) { let k = 0; for (const r of this.$runs) { if (i < k + r.s.length) return r.f; k += r.s.length; } const l = this.$runs[this.$runs.length - 1]; return l ? l.f : this.$df; }
    $paras() { const o = [[]]; for (const r of this.$runs) r.s.split('\r').forEach((s, i) => { if (i) o.push([]); if (s) o[o.length - 1].push({ s, f: r.f }); }); return o; }
    get defaultTextFormat() { return toFormat(this.$df); }
    set defaultTextFormat(f) { this.$df = merge(this.$df, f); }
    getTextFormat(a = -1) { return toFormat(this.$at(Math.max(0, a))); }
    setTextFormat(f, a = -1, b = -1) {
        const n = this.length; if (a < 0) { a = 0; b = n; } else if (b < 0) b = a + 1;
        this.$runs = [...this.$cut(0, a), ...this.$cut(a, b).map((r) => ({ s: r.s, f: merge(r.f, f) })), ...this.$cut(b, n)]; this.$chg();
    }
    get textColor() { return this.$df.color; }
    set textColor(v) { this.$df = { ...this.$df, color: v >>> 0 }; this.$runs = this.$runs.map((r) => ({ s: r.s, f: { ...r.f, color: v >>> 0 } })); this.$chg(); }

    // ---- Reglages
    get type() { return this.$type; } set type(v) { this.$type = v; }
    get autoSize() { return this.$auto; } set autoSize(v) { this.$auto = v; this.$chg(); }
    get wordWrap() { return this.$wrap; } set wordWrap(v) { this.$wrap = !!v; this.$chg(); }
    get multiline() { return this.$multi; } set multiline(v) { this.$multi = !!v; }
    get embedFonts() { return this.$emb; } set embedFonts(v) { this.$emb = !!v; this.$chg(); }
    get displayAsPassword() { return this.$pw; } set displayAsPassword(v) { this.$pw = !!v; this.$chg(); }
    get border() { return this.$border; } set border(v) { this.$border = !!v; this.$inv(); }
    get borderColor() { return this.$bc; } set borderColor(v) { this.$bc = v >>> 0; this.$inv(); }
    get background() { return this.$bg; } set background(v) { this.$bg = !!v; this.$inv(); }
    get backgroundColor() { return this.$bgc; } set backgroundColor(v) { this.$bgc = v >>> 0; this.$inv(); }
    // La position d'un texte est celle de son cadre, qui bouge avec l'ajustement automatique
    $off(i) { this.$layout(); const m = this.$m; return m[i] * this.$ox + m[i + 2] * this.$oy; }
    get x() { return super.x + this.$off(0); }
    set x(v) { super.x = v - this.$off(0); }
    get y() { return super.y + this.$off(1); }
    set y(v) { super.y = v - this.$off(1); }
    get width() { this.$layout(); return super.width; }
    set width(v) { if (Math.abs(this.$m[1]) < 1e-9) { this.$w = v / (this.scaleX || 1); this.$chg(); } }
    get height() { this.$layout(); return super.height; }
    set height(v) { if (Math.abs(this.$m[1]) < 1e-9) { this.$hh = v / (this.scaleY || 1); this.$chg(); } }

    // ---- Mise en page
    $layout() {
        if (this.$lay) return this.$lay;
        const L = { lines: [], tw: 0, th: 0 };
        const inner = this.$w - 4, wrap = this.$wrap;
        let i = 0, y = 0;
        const paras = this.$paras();
        paras.forEach((p, pi) => {
            const pf = p[0] ? p[0].f : this.$at(i);
            const lm = (pf.leftMargin || 0) + (pf.blockIndent || 0) + (pf.bullet ? 36 : 0), avail = inner - lm - (pf.rightMargin || 0);
            let line, x;
            const open = (first) => { line = { at: i, segs: [], w: 0, asc: 0, desc: 0, lead: pf.leading || 0, x: lm + (first ? pf.indent || 0 : 0), al: pf.align, bullet: first && pf.bullet, f: pf, avail }; x = first ? pf.indent || 0 : 0; L.lines.push(line); };
            const close = (n) => {
                if (!line.asc) { const m = measure(pf, this.$emb ? embeddedFor(pf) : null); line.asc = m.asc; line.desc = m.desc; }
                line.n = n; line.w = line.segs.reduce((s, q) => s + q.w, 0);
                const t = line.segs[line.segs.length - 1]; const trail = t ? /\s*$/.exec(t.s)[0].length : 0;
                line.vis = line.w - (wrap && trail ? t.xs[t.xs.length - 1] - t.xs[t.s.length - trail] : 0);
                line.y = y; line.h = line.asc + line.desc; y += line.h + line.lead; L.tw = Math.max(L.tw, line.vis + line.x - lm + lm);
            };
            open(true);
            for (const r of p) {
                const emb = this.$emb ? embeddedFor(r.f) : null, m = measure(r.f, emb), ls = r.f.letterSpacing || 0;
                const s = this.$pw ? '*'.repeat(r.s.length) : r.s;
                const seg = (t) => { const xs = [0]; let w = 0; if (emb) for (const c of t) { w += m.w(c) + ls; xs.push(w); } else for (let k = 0; k < t.length; k++) { w += m.w(t[k]) + ls; xs.push(w); } return { s: t, w, xs, f: r.f, m }; };
                const add = (t) => { const q = seg(t), last = line.segs[line.segs.length - 1]; line.asc = Math.max(line.asc, m.asc); line.desc = Math.max(line.desc, m.desc); if (last && last.f === r.f) { const b = last.w; last.s += q.s; q.xs.slice(1).forEach((v) => last.xs.push(v + b)); last.w += q.w; } else line.segs.push(q); x += q.w; i += t.length; };
                if (!wrap) { add(s); continue; }
                for (const word of s.match(/[^\s-]*(?:[\s-]|$)/g) || []) {
                    if (!word) continue;
                    const q = seg(word), tw = /\s$/.test(word) ? q.xs[word.length - 1] : q.w;
                    if (x + tw > avail && line.segs.length) { close(i - line.at); open(false); }
                    if (tw > avail) { let t = word; while (t) { let k = 1; const z = seg(t); while (k < t.length && x + z.xs[k + 1] <= avail) k++; add(t.slice(0, k)); t = t.slice(k); if (t) { close(i - line.at); open(false); } } } else add(word);
                }
            }
            close(i - line.at);
            if (pi < paras.length - 1) { i++; line.n++; line.br = true; }
        });
        L.th = L.lines.length ? y - L.lines[L.lines.length - 1].lead : 0;
        if (this.$auto !== 'none') {
            this.$hh = Math.ceil(L.th * 20) / 20 + 4;
            if (!wrap) { const w = Math.ceil(L.tw * 20) / 20 + 4, d = this.$w - w; if (this.$auto === 'right') this.$ox += d; else if (this.$auto === 'center') this.$ox += d / 2; this.$w = w; }
        }
        for (const l of L.lines) { const sp = (this.$auto !== 'none' && !wrap ? this.$w - 4 : inner) - l.vis; const free = sp - (l.x - 0); l.px = l.x + (l.al === 'right' ? Math.max(0, free) : l.al === 'center' ? Math.max(0, free / 2) : 0); }
        this.$lay = L;
        if (this.$sv > this.maxScrollV) this.$sv = this.maxScrollV;
        return L;
    }
    get textWidth() { return this.$layout().tw; }
    get textHeight() { return this.$layout().th; }
    get numLines() { return this.$layout().lines.length; }
    get maxScrollV() {
        const L = this.$lay || this.$layout(), l = L.lines, h = this.$hh - 4; if (!l.length) return 1;
        let i = l.length - 1; const end = l[i].y + l[i].h;
        while (i > 0 && end - l[i - 1].y <= h + 0.5) i--;
        return i + 1;
    }
    get scrollV() { return this.$sv; }
    set scrollV(v) { v = Math.max(1, Math.min(this.maxScrollV, v | 0)); if (v !== this.$sv) { this.$sv = v; this.$inv(); this.$emit('scroll'); } }
    get bottomScrollV() { const l = this.$layout().lines, y0 = l[this.$sv - 1] ? l[this.$sv - 1].y : 0; let i = this.$sv; while (i < l.length && l[i].y + l[i].h - y0 <= this.$hh - 4 + 0.5) i++; return i; }
    get scrollH() { return this.$sh; }
    set scrollH(v) { v = Math.max(0, Math.min(this.maxScrollH, v)); if (v !== this.$sh) { this.$sh = v; this.$inv(); } }
    get maxScrollH() { return Math.max(0, Math.ceil(this.$layout().tw - (this.$w - 4))); }
    $selfBounds() { this.$layout(); return [this.$ox, this.$oy, this.$ox + this.$w, this.$oy + this.$hh]; }
    $hit(x, y) { const b = this.$selfBounds(); return x >= b[0] && y >= b[1] && x <= b[2] && y <= b[3]; }

    $paint(x, m, c) {
        const L = this.$layout(), w = this.$w, h = this.$hh;
        const M = $.mul(m, [1, 0, 0, 1, this.$ox, this.$oy]);
        x.setTransform(...M);
        if (this.$bg) { x.fillStyle = R.css(this.$bgc, 255, c); x.fillRect(0, 0, w, h); }
        if (this.$border) { x.strokeStyle = R.css(this.$bc, 255, c); x.lineWidth = 1; x.strokeRect(0.5, 0.5, w - 1, h - 1); }
        const focus = $.stage && $.stage.$focus === this;
        if (!L.lines.length || (!this.$runs.length && !focus)) return;
        const y0 = L.lines[this.$sv - 1] ? L.lines[this.$sv - 1].y : 0;
        x.save(); x.beginPath(); x.rect(1, 1, w - 2, h - 2); x.clip();
        const [a, b] = this.$range(), sel = b > a && (focus || this.$anchor >= 0);
        x.textBaseline = 'alphabetic';
        for (const l of L.lines) {
            const y = 2 + l.y - y0; if (y + l.h < 0) continue; if (y > h) break;
            // Flash n'affiche pas une ligne coupee par le bas
            if (y + l.h > h + 2 && l !== L.lines[this.$sv - 1] && this.$auto === 'none' && L.lines.length > 1) break;
            let px = 2 + l.px - this.$sh;
            if (sel && l.at < b && l.at + l.n > a) { const s = px + this.$colx(l, Math.max(a, l.at) - l.at), e = px + this.$colx(l, Math.min(b, l.at + l.n) - l.at); x.fillStyle = '#000'; x.fillRect(s, y, e - s, l.h); }
            const base = y + l.asc;
            if (l.bullet) { x.fillStyle = R.css(l.f.color, 255, c); x.beginPath(); x.arc(px - 14, base - l.asc * 0.3, 2.2, 0, 7); x.fill(); }
            for (const q of l.segs) {
                x.fillStyle = R.css(q.f.color >>> 0, 255, c);
                if (q.m.emb) {
                    let k = 0; const s = q.m.s;
                    for (const ch of q.s) { const g = q.m.ix.get(ch); if (g !== undefined) { const t = $.mul(M, [s, 0, 0, s, px + q.xs[k], base]); x.setTransform(...t); x.fill(glyphPath(q.m.emb, g), 'evenodd'); } k++; }
                    x.setTransform(...M);
                } else { x.font = q.m.css; if ('letterSpacing' in x) x.letterSpacing = (q.f.letterSpacing || 0) + 'px'; x.fillText(q.s, px, base); }
                if (q.f.underline) x.fillRect(px, base + 1, q.w, 1);
                px += q.w;
            }
        }
        if (focus && this.$type === 'input' && a === b && Math.floor(performance.now() / 500) % 2 === 0) {
            const l = this.$lineOf(a); if (l) { x.fillStyle = R.css(this.$df.color, 255, c); x.fillRect(Math.round(2 + l.px - this.$sh + this.$colx(l, a - l.at)), 2 + l.y - y0, 1, l.h); }
        }
        x.restore();
    }
    // Abscisse d'un caractere dans sa ligne
    $colx(l, k) { let x = 0; for (const s of l.segs) { if (k <= s.s.length) return x + s.xs[Math.min(k, s.xs.length - 1)]; k -= s.s.length; x += s.w; } return x; }
    $lineOf(i) { const l = this.$layout().lines; for (let k = l.length - 1; k >= 0; k--) if (i >= l[k].at) return l[k]; return l[0]; }
    $pos(x, y, near) {
        const L = this.$layout(); x -= this.$ox + 2 - this.$sh; y -= this.$oy + 2; const y0 = L.lines[this.$sv - 1] ? L.lines[this.$sv - 1].y : 0; y += y0;
        let l = L.lines.find((q) => y >= q.y && y < q.y + q.h + q.lead);
        if (!l) { if (!near) return -1; l = y < 0 ? L.lines[0] : L.lines[L.lines.length - 1]; if (!l) return 0; }
        x -= l.px; let i = l.at;
        if (x < 0) return near ? i : -1;
        for (const s of l.segs) { if (x < s.w) { let k = 0; while (k < s.xs.length - 2 && s.xs[k + 1] <= x) k++; return i + k + (near && x > (s.xs[k] + s.xs[k + 1]) / 2 ? 1 : 0); } x -= s.w; i += s.s.length; }
        return near ? l.at + l.n - (l.br ? 1 : 0) : -1;
    }
    getCharIndexAtPoint(x, y) { return this.$pos(x, y, false); }
    getLineIndexAtPoint(x, y) { const L = this.$layout(); y -= this.$oy + 2; const f = L.lines[this.$sv - 1]; y += f ? f.y : 0; return L.lines.findIndex((q) => y >= q.y && y < q.y + q.h + q.lead); }
    getLineIndexOfChar(i) { return this.$layout().lines.indexOf(this.$lineOf(i)); }
    getLineOffset(i) { const l = this.$layout().lines[i]; return l ? l.at : -1; }
    getLineLength(i) { const l = this.$layout().lines[i]; return l ? l.n : 0; }
    getLineText(i) { const l = this.$layout().lines[i]; return l ? this.text.substr(l.at, l.n) : ''; }
    getFirstCharInParagraph(i) { return this.text.lastIndexOf('\r', i - 1) + 1; }
    getCharBoundaries(i) { const l = this.$lineOf(i); if (!l || i >= this.length) return null; const y0 = this.$layout().lines[this.$sv - 1].y, a = this.$colx(l, i - l.at), b = this.$colx(l, i - l.at + 1); return $.rect(this.$ox + 2 + l.px + a, this.$oy + 2 + l.y - y0, b - a, l.h); }
    getLineMetrics(i) { const l = this.$layout().lines[i]; return { x: 2 + l.px, width: l.w, height: l.h + l.lead, ascent: l.asc, descent: l.desc, leading: l.lead }; }

    // ---- Selection, liens et saisie
    $range() { const [a, b] = this.$sel; return a < b ? [a, b] : [b, a]; }
    get selectionBeginIndex() { return this.$range()[0]; }
    get selectionEndIndex() { return this.$range()[1]; }
    get caretIndex() { return this.$sel[1]; }
    get selectedText() { return this.text.slice(...this.$range()); }
    setSelection(a, b) { const n = this.length; this.$sel = [Math.max(0, Math.min(n, a)), Math.max(0, Math.min(n, b))]; this.$inv(); this.$syncInput(); }
    $focusable() { return this.$type === 'input' || this.selectable; }
    $focusIn() { if (this.$type === 'input') $.textInput.open(this); }
    $blur() { this.$sel = [this.$sel[1], this.$sel[1]]; this.$anchor = -1; $.textInput.close(this); this.$inv(); }
    $syncInput() { if ($.stage && $.stage.$focus === this) $.textInput.sync(this); }
    // Modification faite par le joueur
    $typed(v, a, b) {
        v = v.replace(/\n/g, '\r'); if (!this.$multi) v = v.replace(/\r/g, '');
        if (this.restrict !== null && this.restrict !== undefined) { const ok = restrictor(this.restrict); v = [...v].filter(ok).join(''); }
        if (this.maxChars > 0) v = v.slice(0, this.maxChars);
        const old = this.text;
        if (v !== old) {
            // conserve la mise en forme autour de la modification
            let p = 0; while (p < old.length && p < v.length && old[p] === v[p]) p++;
            let q = 0; while (q < old.length - p && q < v.length - p && old[old.length - 1 - q] === v[v.length - 1 - q]) q++;
            const f = p > 0 ? this.$at(p - 1) : this.$runs.length ? this.$at(0) : this.$df, mid = v.slice(p, v.length - q);
            this.$runs = [...this.$cut(0, p), ...(mid ? [{ s: mid, f }] : []), ...this.$cut(old.length - q, old.length)]; this.$htmlSrc = null; this.$lay = null;
        }
        this.$sel = [Math.min(a, v.length), Math.min(b, v.length)]; this.$inv(); this.$reveal();
        if (v !== old) this.dispatchEvent($.n($.Event, 'change', true));
    }
    $reveal() {
        const l = this.$lineOf(this.$sel[1]); if (!l) return; const k = this.$lay.lines.indexOf(l) + 1, x = l.px + this.$colx(l, this.$sel[1] - l.at), w = this.$w - 4;
        if (x - this.$sh > w - 1) this.$sh = Math.ceil(x - w + 1); else if (x < this.$sh) this.$sh = Math.max(0, x - 20);
        if (k < this.$sv) this.scrollV = k; else while (k > this.bottomScrollV && this.$sv < this.maxScrollV) this.scrollV = this.$sv + 1;
    }
    $linkAt() { const [x, y] = this.$mouse(), i = this.$pos(x, y, false); return i >= 0 && i < this.length ? this.$at(i).url || null : null; }
    $cursor() { if (this.$linkAt()) return 'pointer'; return this.$focusable() ? 'text' : 'default'; }
    $pressText() { this.$link = this.$linkAt(); if (!this.$focusable()) return; const [x, y] = this.$mouse(); const i = this.$pos(x, y, true); this.$anchor = i; this.$sel = [i, i]; this.$inv(); this.$syncInput(); }
    $dragSel() { if (this.$anchor < 0) return; const [x, y] = this.$mouse(); this.$sel = [this.$anchor, this.$pos(x, y, true)]; this.$inv(); this.$syncInput(); }
    $clickText() {
        const u = this.$linkAt(); if (!u || u !== this.$link || this.$sel[0] !== this.$sel[1]) return;
        if (u.startsWith('event:')) { const e = $.n(root.flash$events$TextEvent, 'link', true, false, u.slice(6)); this.dispatchEvent(e); return; }
        const [x, y] = this.$mouse(); $.navigate(u, this.$at(this.$pos(x, y, false)).target || '_self');
    }
    $wheel(d) { if (this.mouseWheelEnabled && this.maxScrollV > 1) this.scrollV = this.$sv - d; }
}
const restrictors = new Map();
// Syntaxe de restrict : "A-Z 0-9", "^interdits"
function restrictor(s) {
    if (!restrictors.has(s)) {
        const segs = []; let neg = false, l = [];
        for (let i = 0; i < s.length; i++) {
            let c = s[i]; if (c === '^') { if (l.length || segs.length) segs.push([neg, l]); else if (!i) segs.push([false, [['\0', '\uffff']]]); neg = !neg; l = []; continue; }
            if (c === '\\' && i + 1 < s.length) c = s[++i];
            if (s[i + 1] === '-' && i + 2 < s.length) { l.push([c, s[i + 2]]); i += 2; } else l.push([c, c]);
        }
        segs.push([neg, l]);
        restrictors.set(s, (c) => { let ok = false; for (const [n, q] of segs) if (q.some(([a, b]) => c >= a && c <= b)) ok = !n; return ok; });
    }
    return restrictors.get(s);
}
const toFormat = (f) => { const t = new TextFormat(); for (const k of KEYS) t[k] = f[k] === undefined ? null : f[k]; return t; };
const merge = (a, b) => { const o = { ...a }; for (const k of KEYS) if (b[k] !== null && b[k] !== undefined) o[k] = k === 'color' ? b[k] >>> 0 : ['size', 'leading', 'letterSpacing', 'indent', 'leftMargin', 'rightMargin'].includes(k) ? +b[k] : b[k]; return o; };
$.def('flash.text.TextField', TextField);
$.TextField = TextField;

$.def('flash.text.StaticText', class StaticText extends $.DisplayObject {
    get text() { return this.$sym.r.map(([f, , , , , g]) => g.filter((_, i) => !(i & 1)).map((k) => (this.$swf.sym[f].codes || '')[k] || '').join('')).join('\n'); }
    $selfBounds() { return this.$sym.b; }
    $hit(x, y) { const b = this.$sym.b; return x >= b[0] && y >= b[1] && x <= b[2] && y <= b[3]; }
    $paint(x, m, c) {
        const M = $.mul(m, this.$sym.m);
        for (const [f, size, rgb, a, y, g] of this.$sym.r) {
            const font = this.$swf.sym[f]; if (!font) continue; const s = size / 20 / font.em;
            x.fillStyle = R.css(rgb, a, c);
            for (let i = 0; i < g.length; i += 2) { if (!font.g[g[i]]) continue; const t = $.mul(M, [s, 0, 0, s, g[i + 1] / 20, y / 20]); x.setTransform(...t); x.fill(glyphPath(font, g[i]), 'evenodd'); }
        }
    }
});
})(typeof window === 'undefined' ? globalThis : window);
