/* Lecture d'un fichier .swf : en-tete, liste des tags, bytecode ActionScript 3. */
const zlib = require('zlib');

class Reader {
    constructor(buf, pos = 0) { this.b = buf; this.p = pos; this.bit = 0; }
    align() { if (this.bit) { this.bit = 0; this.p++; } }
    u8() { this.align(); return this.b[this.p++]; }
    s8() { return this.u8() << 24 >> 24; }
    u16() { this.align(); const v = this.b.readUInt16LE(this.p); this.p += 2; return v; }
    s16() { return this.u16() << 16 >> 16; }
    u32() { this.align(); const v = this.b.readUInt32LE(this.p); this.p += 4; return v; }
    s32() { return this.u32() | 0; }
    s24() { const v = this.u8() | this.u8() << 8 | this.u8() << 16; return v << 8 >> 8; }
    f32() { this.align(); const v = this.b.readFloatLE(this.p); this.p += 4; return v; }
    f64() { this.align(); const v = this.b.readDoubleLE(this.p); this.p += 8; return v; }
    fixed() { return this.s32() / 65536; }
    fixed8() { return this.s16() / 256; }
    ub(n) {
        let v = 0;
        while (n--) {
            v = v * 2 + (this.b[this.p] >> (7 - this.bit) & 1);
            if (++this.bit === 8) { this.bit = 0; this.p++; }
        }
        return v;
    }
    sb(n) { const v = this.ub(n); return n && v >= 2 ** (n - 1) ? v - 2 ** n : v; }
    fb(n) { return this.sb(n) / 65536; }
    str() { this.align(); const e = this.b.indexOf(0, this.p); const s = this.b.toString('utf8', this.p, e); this.p = e + 1; return s; }
    u30() {
        let v = 0, s = 0, c;
        do { c = this.b[this.p++]; v |= (c & 127) << s; s += 7; } while (c & 128 && s < 35);
        return v >>> 0;
    }
    rect() { this.align(); const n = this.ub(5); const r = [this.sb(n), this.sb(n), this.sb(n), this.sb(n)]; this.align(); return r; } // xmin xmax ymin ymax
    matrix() {
        this.align();
        const m = [1, 0, 0, 1, 0, 0];
        if (this.ub(1)) { const n = this.ub(5); m[0] = this.fb(n); m[3] = this.fb(n); }
        if (this.ub(1)) { const n = this.ub(5); m[1] = this.fb(n); m[2] = this.fb(n); }
        const n = this.ub(5); m[4] = this.sb(n) / 20; m[5] = this.sb(n) / 20;
        this.align();
        return m;
    }
    cxform(alpha) {
        this.align();
        const add = this.ub(1), mul = this.ub(1), n = this.ub(4);
        const c = [1, 1, 1, 1, 0, 0, 0, 0];
        if (mul) for (let i = 0; i < (alpha ? 4 : 3); i++) c[i] = this.sb(n) / 256;
        if (add) for (let i = 0; i < (alpha ? 4 : 3); i++) c[4 + i] = this.sb(n);
        this.align();
        return c;
    }
}

function open(file) {
    const sig = file.toString('latin1', 0, 3);
    const version = file[3];
    let body;
    if (sig === 'CWS') body = zlib.inflateSync(file.subarray(8), { finishFlush: zlib.constants.Z_SYNC_FLUSH });
    else if (sig === 'FWS') body = file.subarray(8);
    else throw new Error('format ' + sig);
    const r = new Reader(body);
    const rect = r.rect();
    const fps = r.u16() / 256;
    const frames = r.u16();
    return { version, rect, fps, frames, tags: readTags(r, body.length) };
}

function readTags(r, end) {
    const tags = [];
    while (r.p < end) {
        const h = r.u16();
        let len = h & 63;
        if (len === 63) len = r.u32();
        const code = h >> 6;
        if (code === 0) break;
        tags.push({ code, data: r.b.subarray(r.p, r.p + len) });
        r.p += len;
    }
    return tags;
}

function parseAbc(data) {
    const r = new Reader(data);
    r.u16(); r.u16();
    const list = (f, first) => { const n = r.u30(), a = [first]; for (let i = 1; i < n; i++) a.push(f(i)); return a; };
    const abc = {};
    abc.ints = list(() => r.u30() | 0, 0);
    abc.uints = list(() => r.u30(), 0);
    abc.doubles = list(() => r.f64(), NaN);
    abc.strings = list(() => { const n = r.u30(); const s = r.b.toString('utf8', r.p, r.p + n); r.p += n; return s; }, '');
    abc.ns = list((i) => ({ kind: r.u8(), name: abc.strings[r.u30()], id: i }), { kind: 0, name: '*', id: 0 });
    abc.nssets = list(() => Array.from({ length: r.u30() }, () => abc.ns[r.u30()]), []);
    abc.mn = list(() => {
        const k = r.u8();
        switch (k) {
            case 0x07: case 0x0d: { const ns = abc.ns[r.u30()]; const n = r.u30(); return { k, ns: [ns], name: n ? abc.strings[n] : '*' }; }
            case 0x0f: case 0x10: { const n = r.u30(); return { k, rtns: true, name: n ? abc.strings[n] : '*' }; }
            case 0x11: case 0x12: return { k, rtns: true, rtname: true };
            case 0x09: case 0x0e: { const n = r.u30(); return { k, name: n ? abc.strings[n] : '*', ns: abc.nssets[r.u30()] }; }
            case 0x1b: case 0x1c: return { k, rtname: true, ns: abc.nssets[r.u30()] };
            case 0x1d: { const q = r.u30(); return { k, generic: q, params: Array.from({ length: r.u30() }, () => r.u30()) }; }
        }
        throw new Error('multiname ' + k);
    }, { k: 0, any: true, name: '*', ns: [] });
    const all = (f) => Array.from({ length: r.u30() }, (_, i) => f(i));
    const constant = (i, kind) => {
        switch (kind) {
            case 0x03: return abc.ints[i];
            case 0x04: return abc.uints[i];
            case 0x06: return abc.doubles[i];
            case 0x01: return abc.strings[i];
            case 0x0b: return true;
            case 0x0a: return false;
            case 0x0c: return null;
            case 0x00: return undefined;
            default: return { ns: abc.ns[i] };
        }
    };
    abc.methods = all((i) => {
        const n = r.u30(), ret = r.u30();
        const params = Array.from({ length: n }, () => r.u30());
        const name = abc.strings[r.u30()], flags = r.u8();
        const m = { id: i, params, ret, name, flags, opt: [] };
        if (flags & 8) m.opt = all(() => { const v = r.u30(), k = r.u8(); return constant(v, k); });
        if (flags & 128) for (let j = 0; j < n; j++) r.u30();
        return m;
    });
    abc.metadata = all(() => { const name = abc.strings[r.u30()]; const n = r.u30(); for (let i = 0; i < n * 2; i++) r.u30(); return name; });
    const traits = () => all(() => {
        const name = abc.mn[r.u30()], kb = r.u8(), kind = kb & 15, attr = kb >> 4;
        const t = { name, kind, attr };
        if (kind === 0 || kind === 6) {
            t.slot = r.u30(); t.type = r.u30();
            const v = r.u30();
            if (v) t.value = constant(v, r.u8());
            t.hasValue = !!v;
        } else if (kind === 4) { t.slot = r.u30(); t.cls = r.u30(); }
        else { t.slot = r.u30(); t.method = r.u30(); }
        if (attr & 4) all(() => r.u30());
        return t;
    });
    const nc = r.u30();
    abc.classes = Array.from({ length: nc }, () => {
        const c = { name: abc.mn[r.u30()], super: r.u30(), flags: r.u8() };
        if (c.flags & 8) c.protectedNs = abc.ns[r.u30()];
        c.interfaces = all(() => r.u30());
        c.init = r.u30(); c.traits = traits();
        return c;
    });
    abc.classes.forEach((c) => { c.cinit = r.u30(); c.ctraits = traits(); });
    abc.scripts = all(() => ({ init: r.u30(), traits: traits() }));
    abc.bodies = all(() => {
        const b = { method: r.u30(), maxStack: r.u30(), locals: r.u30(), initScope: r.u30(), maxScope: r.u30() };
        const n = r.u30();
        b.code = r.b.subarray(r.p, r.p + n); r.p += n;
        b.ex = all(() => ({ from: r.u30(), to: r.u30(), target: r.u30(), type: r.u30(), name: r.u30() }));
        b.traits = traits();
        abc.methods[b.method].body = b;
        return b;
    });
    return abc;
}

// operandes de chaque instruction : u=u30, b=octet, s=saut s24, w=lookupswitch, d=debug
const OPS = {
    0x01: ['bkpt'], 0x02: ['nop'], 0x03: ['throw'], 0x04: ['getsuper', 'u'], 0x05: ['setsuper', 'u'], 0x06: ['dxns', 'u'], 0x07: ['dxnslate'],
    0x08: ['kill', 'u'], 0x09: ['label'], 0x0c: ['ifnlt', 's'], 0x0d: ['ifnle', 's'], 0x0e: ['ifngt', 's'], 0x0f: ['ifnge', 's'],
    0x10: ['jump', 's'], 0x11: ['iftrue', 's'], 0x12: ['iffalse', 's'], 0x13: ['ifeq', 's'], 0x14: ['ifne', 's'], 0x15: ['iflt', 's'],
    0x16: ['ifle', 's'], 0x17: ['ifgt', 's'], 0x18: ['ifge', 's'], 0x19: ['ifstricteq', 's'], 0x1a: ['ifstrictne', 's'], 0x1b: ['lookupswitch', 'w'],
    0x1c: ['pushwith'], 0x1d: ['popscope'], 0x1e: ['nextname'], 0x1f: ['hasnext'], 0x20: ['pushnull'], 0x21: ['pushundefined'], 0x23: ['nextvalue'],
    0x24: ['pushbyte', 'b'], 0x25: ['pushshort', 'u'], 0x26: ['pushtrue'], 0x27: ['pushfalse'], 0x28: ['pushnan'], 0x29: ['pop'], 0x2a: ['dup'],
    0x2b: ['swap'], 0x2c: ['pushstring', 'u'], 0x2d: ['pushint', 'u'], 0x2e: ['pushuint', 'u'], 0x2f: ['pushdouble', 'u'], 0x30: ['pushscope'],
    0x31: ['pushnamespace', 'u'], 0x32: ['hasnext2', 'uu'], 0x40: ['newfunction', 'u'], 0x41: ['call', 'u'], 0x42: ['construct', 'u'],
    0x43: ['callmethod', 'uu'], 0x44: ['callstatic', 'uu'], 0x45: ['callsuper', 'uu'], 0x46: ['callproperty', 'uu'], 0x47: ['returnvoid'],
    0x48: ['returnvalue'], 0x49: ['constructsuper', 'u'], 0x4a: ['constructprop', 'uu'], 0x4c: ['callproplex', 'uu'], 0x4e: ['callsupervoid', 'uu'],
    0x4f: ['callpropvoid', 'uu'], 0x53: ['applytype', 'u'], 0x55: ['newobject', 'u'], 0x56: ['newarray', 'u'], 0x57: ['newactivation'],
    0x58: ['newclass', 'u'], 0x59: ['getdescendants', 'u'], 0x5a: ['newcatch', 'u'], 0x5d: ['findpropstrict', 'u'], 0x5e: ['findproperty', 'u'],
    0x5f: ['finddef', 'u'], 0x60: ['getlex', 'u'], 0x61: ['setproperty', 'u'], 0x62: ['getlocal', 'u'], 0x63: ['setlocal', 'u'],
    0x64: ['getglobalscope'], 0x65: ['getscopeobject', 'b'], 0x66: ['getproperty', 'u'], 0x68: ['initproperty', 'u'], 0x6a: ['deleteproperty', 'u'],
    0x6c: ['getslot', 'u'], 0x6d: ['setslot', 'u'], 0x6e: ['getglobalslot', 'u'], 0x6f: ['setglobalslot', 'u'], 0x70: ['convert_s'],
    0x71: ['esc_xelem'], 0x72: ['esc_xattr'], 0x73: ['convert_i'], 0x74: ['convert_u'], 0x75: ['convert_d'], 0x76: ['convert_b'],
    0x77: ['convert_o'], 0x78: ['checkfilter'], 0x80: ['coerce', 'u'], 0x82: ['coerce_a'], 0x85: ['coerce_s'], 0x86: ['astype', 'u'],
    0x87: ['astypelate'], 0x90: ['negate'], 0x91: ['increment'], 0x92: ['inclocal', 'u'], 0x93: ['decrement'], 0x94: ['declocal', 'u'],
    0x95: ['typeof'], 0x96: ['not'], 0x97: ['bitnot'], 0xa0: ['add'], 0xa1: ['subtract'], 0xa2: ['multiply'], 0xa3: ['divide'], 0xa4: ['modulo'],
    0xa5: ['lshift'], 0xa6: ['rshift'], 0xa7: ['urshift'], 0xa8: ['bitand'], 0xa9: ['bitor'], 0xaa: ['bitxor'], 0xab: ['equals'],
    0xac: ['strictequals'], 0xad: ['lessthan'], 0xae: ['lessequals'], 0xaf: ['greaterthan'], 0xb0: ['greaterequals'], 0xb1: ['instanceof'],
    0xb2: ['istype', 'u'], 0xb3: ['istypelate'], 0xb4: ['in'], 0xc0: ['increment_i'], 0xc1: ['decrement_i'], 0xc2: ['inclocal_i', 'u'],
    0xc3: ['declocal_i', 'u'], 0xc4: ['negate_i'], 0xc5: ['add_i'], 0xc6: ['subtract_i'], 0xc7: ['multiply_i'], 0xd0: ['getlocal0'],
    0xd1: ['getlocal1'], 0xd2: ['getlocal2'], 0xd3: ['getlocal3'], 0xd4: ['setlocal0'], 0xd5: ['setlocal1'], 0xd6: ['setlocal2'],
    0xd7: ['setlocal3'], 0xef: ['debug', 'd'], 0xf0: ['debugline', 'u'], 0xf1: ['debugfile', 'u'],
};

function disasm(code) {
    const r = new Reader(code), out = [];
    while (r.p < code.length) {
        const at = r.p, op = r.b[r.p++], def = OPS[op];
        if (!def) { out.push({ at, op: 'bad' + op, a: [], next: r.p }); continue; }
        const a = [];
        for (const t of def[1] || '') {
            if (t === 'u') a.push(r.u30());
            else if (t === 'b') a.push(r.s8());
            else if (t === 's') { const o = r.s24(); a.push(r.p + o); }
            else if (t === 'd') { r.u8(); r.u30(); r.u8(); r.u30(); }
            else { const d = at + r.s24(); const n = r.u30(); a.push(d, Array.from({ length: n + 1 }, () => at + r.s24())); }
        }
        out.push({ at, op: def[0], a, next: r.p });
    }
    return out;
}

module.exports = { Reader, open, readTags, parseAbc, disasm };
