/* Symboles d'un .swf (dessins, animations, images, sons, polices, textes) convertis en donnees simples. */
const zlib = require('zlib');
const { Reader, readTags } = require('./swf.js');
const { shape, morph, glyph, box } = require('./shapes.js');

// ---- Images

const crcTable = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
function png(w, h, type, data, bpp) {
    const chunk = (t, d) => {
        const b = Buffer.alloc(d.length + 12); b.writeUInt32BE(d.length, 0); b.write(t, 4, 'latin1'); d.copy(b, 8);
        let c = 0xffffffff; for (let i = 4; i < d.length + 8; i++) c = crcTable[(c ^ b[i]) & 255] ^ (c >>> 8);
        b.writeUInt32BE((c ^ 0xffffffff) >>> 0, d.length + 8); return b;
    };
    const head = Buffer.alloc(13); head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head[8] = 8; head[9] = type;
    const pack = (filter) => {
        const n = w * bpp, raw = Buffer.alloc((n + 1) * h);
        for (let y = 0; y < h; y++) {
            raw[y * (n + 1)] = filter;
            for (let x = 0; x < n; x++) {
                const v = data[y * n + x], up = y ? data[(y - 1) * n + x] : 0, le = x >= bpp ? data[y * n + x - bpp] : 0, ul = y && x >= bpp ? data[(y - 1) * n + x - bpp] : 0;
                let p = 0;
                if (filter === 4) { const q = le + up - ul, a = Math.abs(q - le), b = Math.abs(q - up), c = Math.abs(q - ul); p = a <= b && a <= c ? le : b <= c ? up : ul; }
                raw[y * (n + 1) + 1 + x] = v - p;
            }
        }
        return zlib.deflateSync(raw, { level: 9 });
    };
    const a = pack(0), b = pack(4);
    return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', a.length < b.length ? a : b), chunk('IEND', Buffer.alloc(0))]);
}

function lossless(r, v) {
    const f = r.u8(), w = r.u16(), h = r.u16(), n = f === 3 ? r.u8() + 1 : 0;
    const d = zlib.inflateSync(r.b.subarray(r.p), { finishFlush: zlib.constants.Z_SYNC_FLUSH });
    const out = Buffer.alloc(w * h * 4);
    const put = (i, R, G, B, A) => { if (A && A < 255) { R = Math.min(255, Math.round(R * 255 / A)); G = Math.min(255, Math.round(G * 255 / A)); B = Math.min(255, Math.round(B * 255 / A)); } out[i] = R; out[i + 1] = G; out[i + 2] = B; out[i + 3] = A; };
    let alpha = false;
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
        if (f === 3) {
            const s = v === 2 ? 4 : 3, c = d[n * s + y * (w + 3 & ~3) + x] * s;
            put(i, d[c], d[c + 1], d[c + 2], v === 2 ? d[c + 3] : 255);
        } else if (f === 4) { const q = y * (w * 2 + 3 & ~3) + x * 2, c = d[q] << 8 | d[q + 1]; put(i, (c >> 10 & 31) * 255 / 31, (c >> 5 & 31) * 255 / 31, (c & 31) * 255 / 31, 255); }
        else { const q = (y * w + x) * 4; put(i, d[q + 1], d[q + 2], d[q + 3], v === 2 ? d[q] : 255); }
        if (out[i + 3] !== 255) alpha = true;
    }
    if (alpha) return { w, h, ext: 'png', data: png(w, h, 6, out, 4) };
    const o3 = Buffer.alloc(w * h * 3);
    for (let i = 0, j = 0; i < out.length; i += 4) { o3[j++] = out[i]; o3[j++] = out[i + 1]; o3[j++] = out[i + 2]; }
    return { w, h, ext: 'png', data: png(w, h, 2, o3, 3) };
}

// Retire les marqueurs FFD9 FFD8 en trop de certains JPEG
function cleanJpeg(b) {
    const parts = []; let p = 0;
    for (let i = 0; i < b.length - 3; i++) if (b[i] === 0xff && b[i + 1] === 0xd9 && b[i + 2] === 0xff && b[i + 3] === 0xd8) { parts.push(b.subarray(p, i)); i += 3; p = i + 1; }
    parts.push(b.subarray(p));
    const o = Buffer.concat(parts);
    return o[0] === 0xff && o[1] === 0xd8 ? o : Buffer.concat([Buffer.from([0xff, 0xd8]), o]);
}
function imageSize(b) {
    if (b[0] === 0x89) return [b.readUInt32BE(16), b.readUInt32BE(20), 'png'];
    if (b[0] === 0x47) return [b.readUInt16LE(6), b.readUInt16LE(8), 'gif'];
    for (let i = 2; i < b.length;) {
        if (b[i] !== 0xff) { i++; continue; }
        const m = b[i + 1];
        if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5), 'jpg'];
        if (m === 0xff) { i++; continue; }
        i += m === 0xd8 || (m >= 0xd0 && m <= 0xd7) ? 2 : 2 + b.readUInt16BE(i + 2);
    }
    throw new Error('jpeg');
}

// ---- Sons

const STEPS = [7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 19, 21, 23, 25, 28, 31, 34, 37, 41, 45, 50, 55, 60, 66, 73, 80, 88, 97, 107, 118, 130, 143, 157, 173, 190, 209, 230, 253, 279, 307, 337, 371, 408, 449, 494, 544, 598, 658, 724, 796, 876, 963, 1060, 1166, 1282, 1411, 1552, 1707, 1878, 2066, 2272, 2499, 2749, 3024, 3327, 3660, 4026, 4428, 4871, 5358, 5894, 6484, 7132, 7845, 8630, 9493, 10442, 11487, 12635, 13899, 15289, 16818, 18500, 20350, 22385, 24623, 27086, 29794, 32767];
const INDEX = { 2: [-1, 2], 3: [-1, -1, 2, 4], 4: [-1, -1, -1, -1, 2, 4, 6, 8], 5: [-1, -1, -1, -1, -1, -1, -1, -1, 1, 2, 4, 6, 8, 10, 13, 16] };
function adpcm(r, samples, ch) {
    const bits = r.ub(2) + 2, out = new Int16Array(samples * ch), sign = 1 << (bits - 1);
    const st = Array.from({ length: ch }, () => ({ v: 0, i: 0 }));
    for (let n = 0; n < samples; n++) for (let c = 0; c < ch; c++) {
        if (n % 4096 === 0) { for (; c < ch; c++) { st[c].v = r.sb(16); st[c].i = r.ub(6); out[n * ch + c] = st[c].v; } break; }
        const s = st[c], code = r.ub(bits); let step = STEPS[s.i], d = 0;
        for (let k = sign >> 1; k; k >>= 1) { if (code & k) d += step; step >>= 1; }
        d += step;
        s.v = Math.max(-32768, Math.min(32767, s.v + (code & sign ? -d : d)));
        s.i = Math.max(0, Math.min(88, s.i + INDEX[bits][code & (sign - 1)]));
        out[n * ch + c] = s.v;
    }
    return out;
}
function wav(pcm, rate, ch) {
    const b = Buffer.alloc(44 + pcm.length * 2);
    b.write('RIFF', 0); b.writeUInt32LE(36 + pcm.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(ch, 22);
    b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate * ch * 2, 28); b.writeUInt16LE(ch * 2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(pcm.length * 2, 40);
    pcm.forEach((v, i) => b.writeInt16LE(v, 44 + i * 2));
    return b;
}

// ---- Filtres et modes de fusion

const BLEND = [null, null, 'layer', 'multiply', 'screen', 'lighten', 'darken', 'difference', 'add', 'subtract', 'invert', 'alpha', 'erase', 'overlay', 'hardlight'];
const rgba = (r) => { const c = r.u8() << 16 | r.u8() << 8 | r.u8(); return [c, r.u8() / 255]; };
function filters(r) {
    const out = [];
    for (let n = r.u8(); n--;) {
        const id = r.u8();
        if (id === 0) { const [c, a] = rgba(r), bx = r.fixed(), by = r.fixed(), an = r.fixed(), d = r.fixed(), s = r.fixed8(), f = r.u8(); out.push(['shadow', d, an * 180 / Math.PI, c, a, bx, by, s, f & 31, f >> 7 & 1, f >> 6 & 1, f >> 5 & 1 ? 0 : 1]); }
        else if (id === 1) { const bx = r.fixed(), by = r.fixed(), f = r.u8(); out.push(['blur', bx, by, f >> 3]); }
        else if (id === 2) { const [c, a] = rgba(r), bx = r.fixed(), by = r.fixed(), s = r.fixed8(), f = r.u8(); out.push(['glow', c, a, bx, by, s, f & 31, f >> 7 & 1, f >> 6 & 1]); }
        else if (id === 3) { const h = rgba(r), s = rgba(r), bx = r.fixed(), by = r.fixed(), an = r.fixed(), d = r.fixed(), st = r.fixed8(), f = r.u8(); out.push(['bevel', d, an * 180 / Math.PI, s[0], s[1], h[0], h[1], bx, by, st, f & 15, f >> 7 & 1 ? 'inner' : f >> 4 & 1 ? 'full' : 'outer', f >> 6 & 1]); }
        else if (id === 4 || id === 7) {
            const k = r.u8(), cs = Array.from({ length: k }, () => rgba(r)), rt = Array.from({ length: k }, () => r.u8());
            const bx = r.fixed(), by = r.fixed(), an = r.fixed(), d = r.fixed(), st = r.fixed8(), f = r.u8();
            out.push(['gradglow', d, an * 180 / Math.PI, cs.map((c) => c[0]), cs.map((c) => c[1]), rt, bx, by, st, f & 15, f >> 7 & 1 ? 'inner' : f >> 4 & 1 ? 'full' : 'outer', f >> 6 & 1]);
        } else if (id === 6) out.push(['matrix', Array.from({ length: 20 }, () => +r.f32().toFixed(5))]);
        else throw new Error('filtre ' + id);
    }
    return out;
}

const round = (m) => m.map((v, i) => +v.toFixed(i < 4 ? 5 : 2));
const cx = (c) => c.map((v, i) => (i < 4 ? +v.toFixed(4) : v));

function place(r, v) {
    const f = r.u8(), g = v === 3 ? r.u8() : 0;
    const o = { d: r.u16() };
    if (g & 8) o.cl = r.str();
    if (f & 1) o.mv = 1;
    if (f & 2) o.c = r.u16();
    if (f & 4) o.m = round(r.matrix());
    if (f & 8) o.x = cx(r.cxform(true));
    if (f & 16) o.r = r.u16();
    if (f & 32) o.n = r.str();
    if (f & 64) o.k = r.u16();
    r.align();
    if (g & 1) o.fl = filters(r);
    if (g & 2) o.bl = BLEND[r.u8()] || 'normal';
    if (g & 4) o.ca = r.p < r.b.length ? r.u8() : 1;
    if (g & 32) o.v = r.p < r.b.length ? r.u8() : 1;
    return o;
}

function soundInfo(r) {
    const f = r.u8(), o = {};
    if (f & 32) o.stop = 1;
    if (f & 16) o.once = 1;
    if (f & 1) o.in = r.u32() / 44100;
    if (f & 2) o.out = r.u32() / 44100;
    if (f & 4) o.loops = r.u16();
    if (f & 8) { const n = r.u8(), e = []; for (let i = 0; i < n; i++) e.push([r.u32() / 44100, r.u16() / 32768, r.u16() / 32768]); o.vol = e[0] ? (e[0][1] + e[0][2]) / 2 : 1; }
    return o;
}

/**
 * @param save fonction (donnees, extension) => adresse du fichier enregistre
 */
function convertAssets(swf, save, warn) {
    const sym = {}, classes = {};
    let jpegTables = Buffer.alloc(0), bg = 0xffffff;
    const sprite = (tags, n) => {
        const s = { t: 3, n, f: [] };
        let cur = [];
        const labels = {};
        for (const { code, data } of tags) {
            const r = new Reader(data);
            switch (code) {
                case 1: s.f.push(cur); cur = []; break;
                case 26: cur.push(place(r, 2)); break;
                case 70: cur.push(place(r, 3)); break;
                case 28: cur.push(r.u16()); break;
                case 5: r.u16(); cur.push(r.u16()); break;
                case 43: labels[r.str()] = s.f.length + 1; break;
                case 15: cur.push({ s: r.u16(), i: soundInfo(r) }); break;
                default: define(code, r);
            }
        }
        while (s.f.length > 1 && s.f.length > n) s.f.pop();
        if (cur.length && !s.f.length) s.f.push(cur);
        if (Object.keys(labels).length) s.l = labels;
        return s;
    };
    const define = (code, r) => {
        const put = (o) => { sym[o.id] = o; delete o.id; };
        switch (code) {
            case 2: case 22: case 32: case 83: { const id = r.u16(); put({ id, ...shape(r, { 2: 1, 22: 2, 32: 3, 83: 4 }[code]) }); break; }
            case 46: case 84: { const id = r.u16(); put({ id, ...morph(r, code === 46 ? 1 : 2) }); break; }
            case 39: { const id = r.u16(), n = r.u16(); put({ id, ...sprite(readTags(r, r.b.length), n) }); break; }
            case 34: {
                const id = r.u16(); r.u8(); const off = r.u16(), end = off ? r.p - 2 + off : r.b.length;
                const o = { id, t: 4, r: [] };
                for (;;) {
                    const f = r.u8(); if (!f || r.p >= end) break;
                    const q = { s: f & 15, c: r.u16(), d: r.u16(), m: round(r.matrix()) };
                    const c = cx(r.cxform(true)); if (c.some((v, i) => v !== (i < 4 ? 1 : 0))) q.x = c;
                    if (f & 16) q.fl = filters(r);
                    if (f & 32) q.bl = BLEND[r.u8()] || 'normal';
                    o.r.push(q);
                }
                put(o); break;
            }
            case 17: { const id = r.u16(), s = []; for (let i = 0; i < 4; i++) { const q = r.u16(); s.push(q ? [q, soundInfo(r)] : 0); } if (sym[id]) sym[id].snd = s; break; }
            case 8: jpegTables = r.b; break;
            case 6: case 21: case 35: case 90: {
                const id = r.u16(); let d, alpha;
                if (code === 35 || code === 90) { const n = r.u32(); if (code === 90) r.u16(); d = r.b.subarray(r.p, r.p + n); alpha = r.b.subarray(r.p + n); } else d = r.b.subarray(r.p);
                if (d[0] !== 0x89 && d[0] !== 0x47) d = cleanJpeg(code === 6 ? Buffer.concat([jpegTables, d]) : d);
                const [w, h, ext] = imageSize(d);
                const o = { id, t: 5, w, h, u: save(d, ext) };
                if (alpha && alpha.length && ext === 'jpg') { const a = zlib.inflateSync(alpha, { finishFlush: zlib.constants.Z_SYNC_FLUSH }); if (a.some((v) => v !== 255)) o.a = save(png(w, h, 0, a, 1), 'png'); }
                put(o); break;
            }
            case 20: case 36: { const id = r.u16(), i = lossless(r, code === 20 ? 1 : 2); put({ id, t: 5, w: i.w, h: i.h, u: save(i.data, i.ext) }); break; }
            case 14: {
                const id = r.u16(), f = r.u8(), n = r.u32(), rate = [5512, 11025, 22050, 44100][f >> 2 & 3], ch = (f & 1) + 1;
                let u;
                if (f >> 4 === 2) { r.u16(); u = save(r.b.subarray(r.p), 'mp3'); } else if (f >> 4 === 1) u = save(wav(adpcm(r, n, ch), rate, ch), 'wav'); else { warn('son ' + (f >> 4)); break; }
                put({ id, t: 6, u, s: +(n / rate).toFixed(4) }); break;
            }
            case 75: case 48: {
                const id = r.u16(), f = r.u8(); r.u8(); const nl = r.u8(), name = r.b.toString('utf8', r.p, r.p + nl).replace(/\0+$/, ''); r.p += nl;
                const n = r.u16(), start = r.p, wide = f & 8, em = code === 75 ? 20480 : 1024;
                const o = { id, t: 7, name, bold: f & 1, italic: f >> 1 & 1, em };
                if (n) {
                    const off = Array.from({ length: n }, () => (wide ? r.u32() : r.u16())), codeAt = wide ? r.u32() : r.u16();
                    o.g = off.map((q) => glyph(new Reader(r.b, start + q)));
                    r.p = start + codeAt;
                    o.codes = String.fromCharCode(...Array.from({ length: n }, () => (f & 4 || code === 75 ? r.u16() : r.u8())));
                } else { r.p += wide ? 4 : 2; o.g = []; o.codes = ''; }
                if (f & 128) { o.asc = r.u16(); o.desc = r.u16(); o.lead = r.s16(); o.adv = Array.from({ length: n }, () => r.s16()); }
                put(o); break;
            }
            case 11: case 33: {
                const id = r.u16(), b = box(r.rect()), m = round(r.matrix()), gb = r.u8(), ab = r.u8(), runs = [];
                let font = 0, size = 0, color = [0, 255], x = 0, y = 0;
                for (;;) {
                    r.align(); const f = r.u8(); if (!f) break;
                    if (f & 8) font = r.u16();
                    if (f & 4) { const c = r.u8() << 16 | r.u8() << 8 | r.u8(); color = [c, code === 33 ? r.u8() : 255]; }
                    if (f & 1) x = r.s16();
                    if (f & 2) y = r.s16();
                    if (f & 8) size = r.u16();
                    const g = []; for (let n = r.u8(); n--;) { const i = r.ub(gb), a = r.sb(ab); g.push(i, x); x += a; }
                    runs.push([font, size, color[0], color[1], y, g]);
                }
                put({ id, t: 8, b, m, r: runs }); break;
            }
            case 37: {
                const id = r.u16(), o = { id, t: 9, b: box(r.rect()) };
                const a = r.u8(), f = r.u8();
                o.wrap = a >> 6 & 1; o.multi = a >> 5 & 1; o.pass = a >> 4 & 1; o.ro = a >> 3 & 1;
                o.auto = f >> 6 & 1; o.nosel = f >> 4 & 1; o.border = f >> 3 & 1; o.html = f >> 1 & 1; o.outl = f & 1;
                if (a & 1) o.font = r.u16();
                if (f & 128) o.cls = r.str();
                if (a & 1) o.size = r.u16() / 20;
                if (a & 4) { o.color = r.u8() << 16 | r.u8() << 8 | r.u8(); o.alpha = r.u8(); }
                if (a & 2) o.max = r.u16();
                if (f & 32) { o.align = r.u8(); o.ml = r.u16() / 20; o.mr = r.u16() / 20; o.ind = r.u16() / 20; o.lead = r.s16() / 20; }
                r.str();
                if (a & 128) o.text = r.str();
                put(o); break;
            }
            case 9: bg = r.u8() << 16 | r.u8() << 8 | r.u8(); break;
            case 76: for (let n = r.u16(); n--;) { const id = r.u16(); classes[r.str().replace(/\./g, '$')] = id; } break;
            // attributs, metadonnees, scenes, reperes de rendu des polices, code (traduit a part)
            case 0: case 18: case 19: case 41: case 45: case 63: case 64: case 65: case 69: case 73: case 74: case 77: case 82: case 86: case 88: case 24: break;
            default: warn('tag ' + code);
        }
    };
    const main = sprite(swf.tags, swf.frames);
    sym[0] = main;
    return { sym, classes, bg };
}

module.exports = { convertAssets };
