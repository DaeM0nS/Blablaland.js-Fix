/*
 * Moteur Blablaland : base commune.
 *
 * Le jeu a ete traduit d'ActionScript 3 en JavaScript par tools/convert. Ce dossier fournit les classes
 * dont il se sert (affichage, sons, reseau, texte...), ecrites avec les API standard du navigateur.
 * Les proprietes internes du moteur commencent par $.
 */
(function (global) {
'use strict';
const $ = global.Bbl = {};
const root = $.root = Object.create(null); // definitions connues de tous les fichiers

const hide = (o, k, v) => Object.defineProperty(o, k, { value: v, writable: true, configurable: true, enumerable: false });

// ---- Classes

class Obj {
    $ctor() {}
    hasOwnProperty(k) { return k in this && !(k in Object.prototype); }
    isPrototypeOf() { return false; }
    propertyIsEnumerable(k) { return $.keys(this).includes(String(k)); }
    toString() { return `[object ${(this.constructor.$q || 'Object').replace(/^.*\./, '')}]`; }
}
Obj.$q = 'Object';
$.Obj = Obj;
$.baseError = class extends Error { $ctor(m = '', id = 0) { this.message = String(m); this.errorID = id; } };
$.baseArray = class extends Array { $ctor(...a) { this.push(...a); } };

$.name = (dotted) => dotted.replace(/::/g, '.').replace(/\./g, '$');

// Ajoute une classe du moteur
$.def = (dotted, C) => {
    C.$q = dotted; C.$n = $.name(dotted);
    if (!Object.hasOwn(C, '$if')) C.$if = [];
    root[C.$n] = C;
    return C;
};
$.fnDef = (dotted, f) => { f.$fn = true; root[$.name(dotted)] = f; };

// JavaScript masque le setter herite quand seul le getter est redefini (et inversement)
function fixAccessors(target) {
    const own = Object.getOwnPropertyDescriptors(target);
    for (const k of Object.keys(own)) {
        const d = own[k];
        if (d.value !== undefined || (d.get && d.set) || (!d.get && !d.set)) continue;
        for (let p = Object.getPrototypeOf(target); p; p = Object.getPrototypeOf(p)) {
            const e = Object.getOwnPropertyDescriptor(p, k);
            if (e) { Object.defineProperty(target, k, { get: d.get || e.get, set: d.set || e.set, configurable: true }); break; }
        }
    }
}
$.fixAccessors = fixAccessors;

// Classe du jeu, creee a sa premiere utilisation. Une definition deja connue du parent est prioritaire.
$.cls = (D, n, dotted, sup, ifs, make, cinit) => {
    if (n in D) return;
    Object.defineProperty(D, n, {
        configurable: true, enumerable: true,
        get() {
            const S = sup ? sup() : Obj;
            if (typeof S !== 'function') throw new TypeError(`classe parente de ${dotted} introuvable`);
            const C = make(S);
            C.$q = dotted; C.$n = n; C.$if = ifs; C.$D = D;
            const sym = D.$symbols && D.$symbols[n];
            if (sym) C.$sym = sym;
            fixAccessors(C.prototype);
            Object.defineProperty(D, n, { value: C, configurable: true, enumerable: true, writable: true });
            if (cinit) cinit.call(C);
            return C;
        },
    });
};

$.n = (C, ...a) => {
    if (C.$make) return C.$make(...a);
    const o = new C();
    if (!o.$ctor) return new C(...a);
    if (o.$pre) o.$pre();
    o.$ctor(...a);
    return o;
};

$.lookup = (D, name) => {
    const n = $.name(String(name));
    const v = n in D ? D[n] : { Object, Array, String, Number, Boolean, Date, RegExp, Math, Error }[n];
    if (v === undefined) { const e = new ReferenceError(`Error #1065: Variable ${name} is not defined.`); e.errorID = 1065; throw e; }
    return v;
};

function implementsIface(C, n) {
    for (let K = C; K && K !== Function.prototype; K = Object.getPrototypeOf(K)) {
        const list = Object.hasOwn(K, '$if') ? K.$if : null;
        if (!list) continue;
        for (const i of list) {
            if (i === n) return true;
            const I = (K.$D && K.$D[i]) || root[i];
            if (I && implementsIface(I, n)) return true;
        }
    }
    return false;
}

$.is = (x, C) => {
    if (x === null || x === undefined || !C) return false;
    switch (C) {
        case Object: case Obj: return true;
        case Number: return typeof x === 'number';
        case String: return typeof x === 'string';
        case Boolean: return typeof x === 'boolean';
        case Array: return Array.isArray(x);
        case Function: return typeof x === 'function' && !x.$q;
        case root.int: return typeof x === 'number' && (x | 0) === x;
        case root.uint: return typeof x === 'number' && (x >>> 0) === x;
        case root.Class: return typeof x === 'function' && !!x.$q;
    }
    if (typeof x !== 'object' && typeof x !== 'function') return false;
    if (x instanceof C) return true;
    return !!C.$n && typeof x.constructor === 'function' && implementsIface(x.constructor, C.$n);
};
$.as = (x, C) => ($.is(x, C) ? x : null);
$.cast = (x, C) => {
    if (x === null || x === undefined) return null;
    if (C.$cast) return C.$cast(x);
    if ($.is(x, C)) return x;
    const e = new TypeError(`Error #1034: conversion vers ${C.$q || C.name} impossible`); e.errorID = 1034;
    throw e;
};
$.type = (x) => (x === null ? 'object' : x && x.$xml ? 'xml' : typeof x);
$.s = (x) => (x === null || x === undefined ? null : typeof x === 'string' ? x : String(x));
$.str = (...a) => (a.length ? String(a[0]) : '');
$.err = (e) => e;

// ---- Proprietes dont le nom est calcule

// this["F" + n] : une methode lue ainsi reste liee a son objet, comme avec $.m
$.g = (o, k) => { if (o.$g) return o.$g(k); const v = o[k]; return typeof v === 'function' ? $.m(o, k) : v; };
$.p = (o, k, v) => { if (o.$p) o.$p(k, v); else o[k] = v; };
$.c = (o, k, ...a) => (o.$g ? o.$g(k) : o[k]).apply(o, a);
$.del = (o, k) => (o.$del ? o.$del(k) : delete o[k]);
$.has = (k, o) => (o.$has ? o.$has(k) : k in o);
$.find = (k, withs, other) => { for (const w of withs) if (w !== null && typeof w === 'object' && k in w) return w; return other; };

// Methode lue sans etre appelee : liee a son objet, toujours la meme fonction pour removeEventListener
$.m = (o, k) => {
    const v = o[k];
    if (typeof v !== 'function' || v.$q || typeof o === 'function' || Object.hasOwn(o, k) || !o.$ctor) return v;
    let c = o.$bound;
    if (!c) hide(o, '$bound', c = Object.create(null));
    const b = c[k];
    if (b && b.$of === v) return b;
    const f = v.bind(o); f.$of = v;
    return (c[k] = f);
};

const slotSets = new WeakMap();
$.keys = (o) => {
    if (o === null || o === undefined) return [];
    if (o.$keys) return o.$keys();
    if (o.$ctor && o.constructor.$q) {
        let s = slotSets.get(o.constructor);
        if (!s) slotSets.set(o.constructor, s = new Set(Object.keys(new o.constructor())));
        return Object.keys(o).filter((k) => k[0] !== '$' && !s.has(k));
    }
    return Object.keys(o);
};
$.next = (o, i) => {
    if (!i) i = { k: $.keys(o), n: -1 };
    while (++i.n < i.k.length) if (o.$keys || Object.hasOwn(o, i.k[i.n])) return i;
    return 0;
};
$.nextname = (o, i) => { const k = i.k[i.n]; return typeof k === 'string' && /^(0|[1-9]\d{0,8})$/.test(k) ? +k : k; };
$.nextvalue = (o, i) => $.g(o, i.k[i.n]);

// ---- Types de base

// Copie simple d'un objet du jeu pour l'enregistrer : champs publics seulement
$.json = (o) => JSON.stringify(o === undefined ? null : o, (k, v) => {
    if (!v || typeof v !== 'object' || !v.$ctor) return v;
    const r = {};
    for (const q of Object.keys(v)) { if (q.startsWith('$_')) r[q.slice(2)] = v[q]; else if (q[0] !== '$') r[q] = v[q]; }
    for (let p = Object.getPrototypeOf(v); p && p !== Obj.prototype && p !== Object.prototype; p = Object.getPrototypeOf(p)) {
        for (const [q, d] of Object.entries(Object.getOwnPropertyDescriptors(p))) if (d.get && d.set && q[0] !== '$' && !(q in r)) r[q] = v[q];
    }
    return r;
});
const conv = (f, extra) => Object.assign(f, extra);
root.int = conv(function (x) { return x | 0; }, { $make: (x) => x | 0, $cast: (x) => x | 0, MAX_VALUE: 2147483647, MIN_VALUE: -2147483648, $fn: true });
root.uint = conv(function (x) { return x >>> 0; }, { $make: (x) => x >>> 0, $cast: (x) => x >>> 0, MAX_VALUE: 4294967295, MIN_VALUE: 0, $fn: true });
root.Class = function (x) { return x; }; root.Class.$fn = true;
$.fnDef('trace', (...a) => { if ($.debug) console.log(...a); });
root.Number = Number; root.String = String; root.Object = Object; root.Array = Array; root.Boolean = Boolean;

Object.entries({ CASEINSENSITIVE: 1, DESCENDING: 2, UNIQUESORT: 4, RETURNINDEXEDARRAY: 8, NUMERIC: 16 }).forEach(([k, v]) => hide(Array, k, v));
const nativeSort = Array.prototype.sort;
function comparator(o) {
    return (a, b) => {
        let r;
        if (o & 16) r = a - b;
        else {
            a = String(a); b = String(b);
            if (o & 1) { a = a.toLowerCase(); b = b.toLowerCase(); }
            r = a < b ? -1 : a > b ? 1 : 0;
        }
        return o & 2 ? -r : r;
    };
}
hide(Array.prototype, 'sort', function (f, o) {
    if (typeof f === 'number') return nativeSort.call(this, comparator(f));
    if (typeof f === 'function' && o) return nativeSort.call(this, o & 2 ? (a, b) => -f(a, b) : f);
    return nativeSort.call(this, f);
});
hide(Array.prototype, 'sortOn', function (names, opts) {
    const n = Array.isArray(names) ? names : [names];
    const c = n.map((_, i) => comparator((Array.isArray(opts) ? opts[i] : opts) || 0));
    return nativeSort.call(this, (a, b) => {
        for (let i = 0; i < n.length; i++) { const r = c[i](a[n[i]], b[n[i]]); if (r) return r; }
        return 0;
    });
});
$.arr = (...a) => (a.length === 1 ? $.arr1(a[0]) : a);
$.arr1 = (x) => (typeof x === 'number' ? new Array(x) : [x]);
const vecs = new Map();
$.vec = (T) => {
    if (!vecs.has(T)) {
        const fill = T === Number || T === root.int || T === root.uint ? 0 : T === Boolean ? false : null;
        const V = function (a) { return Array.from(a); };
        V.$q = '__AS3__.vec.Vector'; V.$make = (n = 0) => new Array(n >>> 0).fill(fill);
        vecs.set(T, V);
    }
    return vecs.get(T);
};

for (const [k, m] of Object.entries({ fullYear: 'FullYear', month: 'Month', date: 'Date', hours: 'Hours', minutes: 'Minutes', seconds: 'Seconds', milliseconds: 'Milliseconds', time: 'Time' })) {
    Object.defineProperty(Date.prototype, k, { configurable: true, get() { return this['get' + m](); }, set(v) { this['set' + m](v); } });
}
hide(Error.prototype, 'getStackTrace', function () { return this.stack; });

// ---- flash.utils

const t0 = performance.now();
$.fnDef('flash.utils.getTimer', () => Math.floor(performance.now() - t0));
$.fnDef('flash.utils.getQualifiedClassName', (x) => {
    if (x === null || x === undefined) return 'null';
    if (typeof x === 'number') return (x | 0) === x ? 'int' : 'Number';
    const C = typeof x === 'function' ? x : x.constructor;
    const q = C && (C.$q || C.name) || 'Object';
    return q.replace(/\.(?=[^.]*$)/, '::');
});
$.fnDef('flash.utils.describeType', () => $.n(root.XML, '<type/>'));
$.fnDef('flash.utils.setTimeout', (f, d, ...a) => setTimeout(() => $.guard(f, null, a), d));
$.fnDef('flash.utils.clearTimeout', (i) => clearTimeout(i));
$.fnDef('flash.utils.setInterval', (f, d, ...a) => setInterval(() => $.guard(f, null, a), d));
$.fnDef('flash.utils.clearInterval', (i) => clearInterval(i));
$.fnDef('flash.utils.getDefinitionByName', (n) => $.lookup(root, n));

// Une erreur dans une fonction du jeu ne doit pas arreter les autres
$.errors = 0;
$.guard = (f, self, args) => {
    try { return f.apply(self, args); } catch (e) {
        if ($.errors++ < 200) console.error(e);
        return undefined;
    }
};

$.enums = (name, values) => { const C = class extends Obj {}; for (const k in values) C[k] = values[k]; return $.def(name, C); };
$.enums('flash.utils.Endian', { BIG_ENDIAN: 'bigEndian', LITTLE_ENDIAN: 'littleEndian' });

$.def('flash.utils.Dictionary', class Dictionary extends Obj {
    constructor() { super(); hide(this, '$map', new Map()); }
    $g(k) { return typeof k === 'object' || typeof k === 'function' ? this.$map.get(k) : this[k]; }
    $p(k, v) { if (typeof k === 'object' || typeof k === 'function') this.$map.set(k, v); else this[k] = v; }
    $del(k) { return typeof k === 'object' || typeof k === 'function' ? this.$map.delete(k) : delete this[k]; }
    $has(k) { return typeof k === 'object' || typeof k === 'function' ? this.$map.has(k) : k in this; }
    $keys() { return Object.keys(this).concat([...this.$map.keys()]); }
});

const utf8 = new TextDecoder(), utf8enc = new TextEncoder();
const f64 = new DataView(new ArrayBuffer(8));
class ByteArray extends Obj {
    constructor() { super(); this.$b = new Uint8Array(64); this.$len = 0; this.position = 0; this.endian = 'bigEndian'; this.objectEncoding = 3; }
    static $from(bytes) { const b = new ByteArray(); b.$b = bytes; b.$len = bytes.length; return b; }
    get $bytes() { return this.$b.subarray(0, this.$len); }
    get length() { return this.$len; }
    set length(n) { this.$room(n); if (n < this.$len) this.$b.fill(0, n, this.$len); this.$len = n; if (this.position > n) this.position = n; }
    get bytesAvailable() { return Math.max(0, this.$len - this.position); }
    $room(n) { if (n > this.$b.length) { const b = new Uint8Array(Math.max(n, this.$b.length * 2)); b.set(this.$bytes); this.$b = b; } }
    $g(k) { return typeof k === 'number' || /^\d+$/.test(k) ? (k < this.$len ? this.$b[k] : undefined) : this[k]; }
    $p(k, v) { if (typeof k === 'number') { if (k >= this.$len) this.length = k + 1; this.$b[k] = v; } else this[k] = v; }
    clear() { this.length = 0; this.position = 0; }
    $take(n) {
        if (this.position + n > this.$len) { const e = new RangeError('Error #2030: End of file was encountered.'); e.errorID = 2030; throw e; }
        const p = this.position; this.position += n; return p;
    }
    $put(n) { const p = this.position, e = p + n; this.$room(e); if (e > this.$len) this.$len = e; this.position = e; return p; }
    $read(n) { const p = this.$take(n), le = this.endian === 'littleEndian'; let v = 0; for (let i = 0; i < n; i++) v = v * 256 + this.$b[le ? p + n - 1 - i : p + i]; return v; }
    $write(v, n) { const p = this.$put(n), le = this.endian === 'littleEndian'; v >>>= 0; for (let i = 0; i < n; i++) { this.$b[le ? p + i : p + n - 1 - i] = v & 255; v >>>= 8; } }
    readByte() { return this.$read(1) << 24 >> 24; }
    readUnsignedByte() { return this.$read(1); }
    readBoolean() { return this.$read(1) !== 0; }
    readShort() { return this.$read(2) << 16 >> 16; }
    readUnsignedShort() { return this.$read(2); }
    readInt() { return this.$read(4) | 0; }
    readUnsignedInt() { return this.$read(4); }
    readDouble() { const p = this.$take(8); for (let i = 0; i < 8; i++) f64.setUint8(i, this.$b[p + i]); return f64.getFloat64(0, this.endian === 'littleEndian'); }
    readFloat() { const p = this.$take(4); for (let i = 0; i < 4; i++) f64.setUint8(i, this.$b[p + i]); return f64.getFloat32(0, this.endian === 'littleEndian'); }
    readUTFBytes(n) { const p = this.$take(n); return utf8.decode(this.$b.subarray(p, p + n)); }
    readUTF() { return this.readUTFBytes(this.readUnsignedShort()); }
    readBytes(b, off = 0, n = 0) { n = n || this.bytesAvailable; const p = this.$take(n); b.$room(off + n); b.$b.set(this.$b.subarray(p, p + n), off); b.$len = Math.max(b.$len, off + n); }
    writeByte(v) { this.$write(v, 1); }
    writeBoolean(v) { this.$write(v ? 1 : 0, 1); }
    writeShort(v) { this.$write(v, 2); }
    writeInt(v) { this.$write(v, 4); }
    writeUnsignedInt(v) { this.$write(v, 4); }
    writeDouble(v) { const p = this.$put(8); f64.setFloat64(0, v, this.endian === 'littleEndian'); for (let i = 0; i < 8; i++) this.$b[p + i] = f64.getUint8(i); }
    writeFloat(v) { const p = this.$put(4); f64.setFloat32(0, v, this.endian === 'littleEndian'); for (let i = 0; i < 4; i++) this.$b[p + i] = f64.getUint8(i); }
    writeUTFBytes(s) { const b = utf8enc.encode(s); const p = this.$put(b.length); this.$b.set(b, p); }
    writeUTF(s) { const b = utf8enc.encode(s); this.writeShort(b.length); const p = this.$put(b.length); this.$b.set(b, p); }
    writeBytes(b, off = 0, n = 0) { const src = b.$b.slice(off, n ? off + n : b.$len); const p = this.$put(src.length); this.$b.set(src, p); }
    // Utilise par le jeu pour copier des objets simples
    writeObject(o) { const b = utf8enc.encode(JSON.stringify(o === undefined ? null : o)); this.writeUnsignedInt(b.length); const p = this.$put(b.length); this.$b.set(b, p); }
    readObject() { return JSON.parse(this.readUTFBytes(this.readUnsignedInt())); }
    toString() { return utf8.decode(this.$bytes); }
}
$.def('flash.utils.ByteArray', ByteArray);
$.ByteArray = ByteArray;

// ---- flash.events

class Event extends Obj {
    constructor() { super(); this.type = ''; this.bubbles = false; this.cancelable = false; this.target = null; this.currentTarget = null; this.eventPhase = 2; this.$stop = 0; this.$prevent = false; }
    $ctor(type, bubbles = false, cancelable = false) { this.type = type; this.bubbles = !!bubbles; this.cancelable = !!cancelable; }
    clone() { return $.n(this.constructor, this.type, this.bubbles, this.cancelable); }
    stopPropagation() { this.$stop = Math.max(this.$stop, 1); }
    stopImmediatePropagation() { this.$stop = 2; }
    preventDefault() { if (this.cancelable) this.$prevent = true; }
    isDefaultPrevented() { return this.$prevent; }
    formatToString(...a) { return `[${a[0]}]`; }
    toString() { return `[${this.constructor.$q.replace(/^.*\./, '')} type="${this.type}"]`; }
}
const eventClass = (name, C, types) => {
    for (const t of types.split(' ')) {
        const [k, v] = t.split('=');
        C[k] = v || k.toLowerCase().replace(/_(.)/g, (_, c) => c.toUpperCase());
    }
    return $.def('flash.events.' + name, C);
};
$.Event = eventClass('Event', Event, 'ACTIVATE ADDED ADDED_TO_STAGE CANCEL CHANGE CLEAR CLOSE COMPLETE CONNECT COPY CUT DEACTIVATE ENTER_FRAME EXIT_FRAME FRAME_CONSTRUCTED FULLSCREEN ID3 INIT MOUSE_LEAVE OPEN PASTE REMOVED REMOVED_FROM_STAGE RENDER RESIZE SCROLL SELECT SELECT_ALL SOUND_COMPLETE TAB_CHILDREN_CHANGE TAB_ENABLED_CHANGE TAB_INDEX_CHANGE UNLOAD');
class MouseEvent extends Event {
    constructor() { super(); this.$lx = NaN; this.$ly = NaN; this.relatedObject = null; this.ctrlKey = this.altKey = this.shiftKey = this.buttonDown = false; this.delta = 0; }
    $ctor(type, bubbles = true, cancelable = false, x = NaN, y = NaN, rel = null, ctrl = false, alt = false, shift = false, down = false, delta = 0) {
        super.$ctor(type, bubbles, cancelable);
        this.$lx = x; this.$ly = y; this.relatedObject = rel; this.ctrlKey = ctrl; this.altKey = alt; this.shiftKey = shift; this.buttonDown = down; this.delta = delta;
    }
    get localX() { return this.$lx; } set localX(v) { this.$lx = v; }
    get localY() { return this.$ly; } set localY(v) { this.$ly = v; }
    get stageX() { return this.$pt ? this.$pt[0] : $.stage ? $.stage.mouseX : 0; }
    get stageY() { return this.$pt ? this.$pt[1] : $.stage ? $.stage.mouseY : 0; }
    updateAfterEvent() {}
    clone() { const e = $.n(MouseEvent, this.type, this.bubbles, this.cancelable, this.$lx, this.$ly, this.relatedObject, this.ctrlKey, this.altKey, this.shiftKey, this.buttonDown, this.delta); e.$pt = this.$pt; return e; }
}
eventClass('MouseEvent', MouseEvent, 'CLICK DOUBLE_CLICK MOUSE_DOWN MOUSE_MOVE MOUSE_OUT MOUSE_OVER MOUSE_UP MOUSE_WHEEL ROLL_OUT ROLL_OVER RELEASE_OUTSIDE RIGHT_CLICK');
eventClass('KeyboardEvent', class KeyboardEvent extends Event {
    constructor() { super(); this.charCode = 0; this.keyCode = 0; this.keyLocation = 0; this.ctrlKey = this.altKey = this.shiftKey = false; }
    $ctor(type, bubbles = true, cancelable = false, c = 0, k = 0, loc = 0, ctrl = false, alt = false, shift = false) {
        super.$ctor(type, bubbles, cancelable); this.charCode = c; this.keyCode = k; this.keyLocation = loc; this.ctrlKey = ctrl; this.altKey = alt; this.shiftKey = shift;
    }
}, 'KEY_DOWN KEY_UP');
eventClass('FocusEvent', class FocusEvent extends Event {
    constructor() { super(); this.relatedObject = null; this.shiftKey = false; this.keyCode = 0; }
    $ctor(type, bubbles = true, cancelable = false, rel = null) { super.$ctor(type, bubbles, cancelable); this.relatedObject = rel; }
}, 'FOCUS_IN FOCUS_OUT KEY_FOCUS_CHANGE MOUSE_FOCUS_CHANGE');
class TextEvent extends Event {
    constructor() { super(); this.text = ''; }
    $ctor(type, bubbles = false, cancelable = false, text = '') { super.$ctor(type, bubbles, cancelable); this.text = text; }
    clone() { return $.n(this.constructor, this.type, this.bubbles, this.cancelable, this.text); }
}
eventClass('TextEvent', TextEvent, 'LINK TEXT_INPUT');
class ErrorEvent extends TextEvent { constructor() { super(); this.errorID = 0; } }
eventClass('ErrorEvent', ErrorEvent, 'ERROR');
eventClass('IOErrorEvent', class IOErrorEvent extends ErrorEvent {}, 'IO_ERROR');
eventClass('AsyncErrorEvent', class AsyncErrorEvent extends ErrorEvent {}, 'ASYNC_ERROR');
eventClass('SecurityErrorEvent', class SecurityErrorEvent extends ErrorEvent {}, 'SECURITY_ERROR');
eventClass('DataEvent', class DataEvent extends TextEvent { get data() { return this.text; } set data(v) { this.text = v; } }, 'DATA UPLOAD_COMPLETE_DATA');
eventClass('ProgressEvent', class ProgressEvent extends Event {
    constructor() { super(); this.bytesLoaded = 0; this.bytesTotal = 0; }
    $ctor(type, bubbles = false, cancelable = false, l = 0, t = 0) { super.$ctor(type, bubbles, cancelable); this.bytesLoaded = l; this.bytesTotal = t; }
}, 'PROGRESS SOCKET_DATA');
eventClass('StatusEvent', class StatusEvent extends Event {
    constructor() { super(); this.code = ''; this.level = ''; }
    $ctor(type, bubbles = false, cancelable = false, code = '', level = '') { super.$ctor(type, bubbles, cancelable); this.code = code; this.level = level; }
}, 'STATUS');
eventClass('HTTPStatusEvent', class HTTPStatusEvent extends Event { constructor() { super(); this.status = 0; } }, 'HTTP_STATUS=httpStatus');
eventClass('TimerEvent', class TimerEvent extends Event { updateAfterEvent() {} }, 'TIMER TIMER_COMPLETE');

// Evenements recus par tous les objets qui les ecoutent, affiches ou non
const BROADCAST = new Set(['enterFrame', 'exitFrame', 'frameConstructed', 'render', 'activate', 'deactivate']);
$.broadcast = {};
BROADCAST.forEach((t) => { $.broadcast[t] = new Set(); });

class EventDispatcher extends Obj {
    constructor() { super(); this.$ev = null; }
    addEventListener(type, f, capture = false, priority = 0) {
        if (typeof f !== 'function') return;
        const ev = this.$ev || (this.$ev = Object.create(null));
        const list = ev[type] || (ev[type] = []);
        if (list.some((l) => l.f === f && l.c === capture)) return;
        const copy = list.slice();
        let i = copy.length;
        while (i > 0 && copy[i - 1].p < priority) i--;
        copy.splice(i, 0, { f, c: capture, p: priority });
        ev[type] = copy;
        if (BROADCAST.has(type)) $.broadcast[type].add(this);
    }
    removeEventListener(type, f, capture = false) {
        const list = this.$ev && this.$ev[type];
        if (!list) return;
        const l = list.filter((x) => x.f !== f || x.c !== capture);
        if (l.length) this.$ev[type] = l;
        else { delete this.$ev[type]; if (BROADCAST.has(type)) $.broadcast[type].delete(this); }
    }
    hasEventListener(type) { return !!(this.$ev && this.$ev[type]); }
    willTrigger(type) { for (let o = this; o; o = o.$parent) if (o.hasEventListener(type)) return true; return false; }
    $fire(e, phase) {
        const list = this.$ev && this.$ev[e.type];
        if (!list) return;
        e.currentTarget = this; e.eventPhase = phase;
        for (const l of list) {
            if (phase === 1 ? !l.c : l.c) continue;
            $.guard(l.f, null, [e]);
            if (e.$stop === 2) return;
        }
    }
    dispatchEvent(e) {
        if (e.target) e = e.clone();
        e.target = this.$evTarget || this;
        if ((e.bubbles || e.$capture) && this.$parent !== undefined) {
            const path = [];
            for (let o = this.$parent; o; o = o.$parent) path.push(o);
            for (let i = path.length - 1; i >= 0 && !e.$stop; i--) path[i].$fire(e, 1);
            if (!e.$stop) this.$fire(e, 2);
            if (e.bubbles) for (let i = 0; i < path.length && !e.$stop; i++) path[i].$fire(e, 3);
        } else this.$fire(e, 2);
        return !e.$prevent;
    }
    $emit(type) { if (this.$ev && this.$ev[type]) this.dispatchEvent($.n(Event, type)); }
}
EventDispatcher.$if = ['flash$events$IEventDispatcher'];
$.def('flash.events.EventDispatcher', EventDispatcher);
$.def('flash.events.IEventDispatcher', class extends Obj {});
$.EventDispatcher = EventDispatcher;

$.def('flash.utils.Timer', class Timer extends EventDispatcher {
    constructor() { super(); this.$delay = 0; this.repeatCount = 0; this.currentCount = 0; this.$id = 0; }
    $ctor(delay, repeat = 0) { this.$delay = +delay; this.repeatCount = repeat | 0; }
    get running() { return this.$id !== 0; }
    get delay() { return this.$delay; }
    set delay(v) { this.$delay = +v; if (this.$id) { this.stop(); this.start(); } }
    start() {
        if (this.$id || (this.repeatCount && this.currentCount >= this.repeatCount)) return;
        let due = performance.now() + this.$delay;
        const tick = () => {
            const id = this.$id;
            this.currentCount++;
            const last = this.repeatCount && this.currentCount >= this.repeatCount;
            if (last) this.$id = 0;
            this.dispatchEvent($.n(root.flash$events$TimerEvent, 'timer'));
            if (last) { this.dispatchEvent($.n(root.flash$events$TimerEvent, 'timerComplete')); return; }
            if (this.$id !== id) return; // arrete ou relance entre-temps
            const now = performance.now();
            due = Math.max(due + this.$delay, now - 100);
            this.$id = $.setTimeout(tick, Math.max(0, due - now));
        };
        this.$id = $.setTimeout(tick, this.$delay);
    }
    stop() { $.clearTimeout(this.$id); this.$id = 0; }
    reset() { this.stop(); this.currentCount = 0; }
});

// ---- Horloge

// Les navigateurs ralentissent les minuteries des onglets caches, pas celles d'un Worker :
// le personnage continue ainsi d'exister quand le joueur change d'onglet.
let clock = null, clockId = 0;
const waiting = new Map();
function getClock() {
    if (clock || typeof Worker === 'undefined' || typeof Blob === 'undefined') return clock;
    const src = 'const t={};onmessage=e=>{const[i,d]=e.data;if(d<0){clearTimeout(t[i]);delete t[i]}else t[i]=setTimeout(()=>{delete t[i];postMessage(i)},d)}';
    clock = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
    clock.onmessage = (e) => { const f = waiting.get(e.data); if (f) { waiting.delete(e.data); $.guard(f, null, []); } };
    return clock;
}
$.setTimeout = (f, d) => {
    const id = ++clockId;
    waiting.set(id, f);
    getClock().postMessage([id, Math.max(0, d)]);
    return id;
};
$.clearTimeout = (id) => { if (waiting.delete(id)) getClock().postMessage([id, -1]); };

// ---- flash.geom

class Point extends Obj {
    constructor() { super(); this.x = 0; this.y = 0; }
    $ctor(x = 0, y = 0) { this.x = +x; this.y = +y; }
    get length() { return Math.hypot(this.x, this.y); }
    add(p) { return $.pt(this.x + p.x, this.y + p.y); }
    subtract(p) { return $.pt(this.x - p.x, this.y - p.y); }
    offset(x, y) { this.x += x; this.y += y; }
    clone() { return $.pt(this.x, this.y); }
    equals(p) { return this.x === p.x && this.y === p.y; }
    normalize(t) { const l = this.length; if (l) { this.x *= t / l; this.y *= t / l; } }
    toString() { return `(x=${this.x}, y=${this.y})`; }
    static distance(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
    static interpolate(a, b, f) { return $.pt(b.x + (a.x - b.x) * f, b.y + (a.y - b.y) * f); }
    static polar(l, a) { return $.pt(l * Math.cos(a), l * Math.sin(a)); }
}
$.def('flash.geom.Point', Point);
$.pt = (x, y) => { const p = new Point(); p.x = x; p.y = y; return p; };

class Rectangle extends Obj {
    constructor() { super(); this.x = 0; this.y = 0; this.width = 0; this.height = 0; }
    $ctor(x = 0, y = 0, w = 0, h = 0) { this.x = +x; this.y = +y; this.width = +w; this.height = +h; }
    get left() { return this.x; } set left(v) { this.width += this.x - v; this.x = v; }
    get top() { return this.y; } set top(v) { this.height += this.y - v; this.y = v; }
    get right() { return this.x + this.width; } set right(v) { this.width = v - this.x; }
    get bottom() { return this.y + this.height; } set bottom(v) { this.height = v - this.y; }
    get topLeft() { return $.pt(this.x, this.y); } set topLeft(p) { this.left = p.x; this.top = p.y; }
    get bottomRight() { return $.pt(this.right, this.bottom); } set bottomRight(p) { this.right = p.x; this.bottom = p.y; }
    get size() { return $.pt(this.width, this.height); }
    clone() { return $.rect(this.x, this.y, this.width, this.height); }
    contains(x, y) { return x >= this.x && x < this.right && y >= this.y && y < this.bottom; }
    containsPoint(p) { return this.contains(p.x, p.y); }
    containsRect(r) { return r.x >= this.x && r.y >= this.y && r.right <= this.right && r.bottom <= this.bottom; }
    isEmpty() { return this.width <= 0 || this.height <= 0; }
    setEmpty() { this.x = this.y = this.width = this.height = 0; }
    inflate(x, y) { this.x -= x; this.width += 2 * x; this.y -= y; this.height += 2 * y; }
    offset(x, y) { this.x += x; this.y += y; }
    offsetPoint(p) { this.offset(p.x, p.y); }
    equals(r) { return r.x === this.x && r.y === this.y && r.width === this.width && r.height === this.height; }
    intersection(r) {
        const x = Math.max(this.x, r.x), y = Math.max(this.y, r.y), a = Math.min(this.right, r.right), b = Math.min(this.bottom, r.bottom);
        return a > x && b > y && !this.isEmpty() && !r.isEmpty() ? $.rect(x, y, a - x, b - y) : $.rect(0, 0, 0, 0);
    }
    intersects(r) { return !this.intersection(r).isEmpty(); }
    union(r) {
        if (this.isEmpty()) return r.clone();
        if (r.isEmpty()) return this.clone();
        const x = Math.min(this.x, r.x), y = Math.min(this.y, r.y);
        return $.rect(x, y, Math.max(this.right, r.right) - x, Math.max(this.bottom, r.bottom) - y);
    }
    toString() { return `(x=${this.x}, y=${this.y}, w=${this.width}, h=${this.height})`; }
}
$.def('flash.geom.Rectangle', Rectangle);
$.rect = (x, y, w, h) => { const r = new Rectangle(); r.x = x; r.y = y; r.width = w; r.height = h; return r; };

class Matrix extends Obj {
    constructor() { super(); this.a = 1; this.b = 0; this.c = 0; this.d = 1; this.tx = 0; this.ty = 0; }
    $ctor(a = 1, b = 0, c = 0, d = 1, tx = 0, ty = 0) { this.$set([+a, +b, +c, +d, +tx, +ty]); }
    get $arr() { return [this.a, this.b, this.c, this.d, this.tx, this.ty]; }
    $set(m) { [this.a, this.b, this.c, this.d, this.tx, this.ty] = m; return this; }
    clone() { return new Matrix().$set(this.$arr); }
    identity() { this.$set([1, 0, 0, 1, 0, 0]); }
    concat(m) { this.$set($.mul(m.$arr, this.$arr)); }
    invert() { this.$set($.inv(this.$arr)); }
    rotate(q) { const c = Math.cos(q), s = Math.sin(q); this.$set($.mul([c, s, -s, c, 0, 0], this.$arr)); }
    scale(x, y) { this.$set($.mul([x, 0, 0, y, 0, 0], this.$arr)); }
    translate(x, y) { this.tx += x; this.ty += y; }
    createBox(sx, sy, r = 0, tx = 0, ty = 0) { this.identity(); this.rotate(r); this.scale(sx, sy); this.tx = tx; this.ty = ty; }
    createGradientBox(w, h, r = 0, tx = 0, ty = 0) { this.createBox(w / 1638.4, h / 1638.4, r, tx + w / 2, ty + h / 2); }
    transformPoint(p) { const q = $.app(this.$arr, p.x, p.y); return $.pt(q[0], q[1]); }
    deltaTransformPoint(p) { return $.pt(p.x * this.a + p.y * this.c, p.x * this.b + p.y * this.d); }
    toString() { return `(a=${this.a}, b=${this.b}, c=${this.c}, d=${this.d}, tx=${this.tx}, ty=${this.ty})`; }
}
$.def('flash.geom.Matrix', Matrix);
$.Matrix = Matrix;
// m2 applique d'abord, puis m1
$.mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
$.inv = (m) => { const d = m[0] * m[3] - m[1] * m[2]; if (!d) return [0, 0, 0, 0, 0, 0]; return [m[3] / d, -m[1] / d, -m[2] / d, m[0] / d, (m[2] * m[5] - m[3] * m[4]) / d, (m[1] * m[4] - m[0] * m[5]) / d]; };
$.app = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];

class ColorTransform extends Obj {
    constructor() { super(); this.$c = [1, 1, 1, 1, 0, 0, 0, 0]; }
    $ctor(r = 1, g = 1, b = 1, a = 1, ro = 0, go = 0, bo = 0, ao = 0) { this.$c = [+r, +g, +b, +a, +ro, +go, +bo, +ao]; }
    get color() { return (this.$c[4] << 16 | this.$c[5] << 8 | this.$c[6]) >>> 0; }
    set color(v) { this.$c = [0, 0, 0, this.$c[3], v >> 16 & 255, v >> 8 & 255, v & 255, this.$c[7]]; }
    concat(o) { this.$c = $.cmul(this.$c, o.$c); }
    toString() { return `(${this.$c.join(', ')})`; }
}
['redMultiplier', 'greenMultiplier', 'blueMultiplier', 'alphaMultiplier', 'redOffset', 'greenOffset', 'blueOffset', 'alphaOffset'].forEach((k, i) => {
    Object.defineProperty(ColorTransform.prototype, k, { get() { return this.$c[i]; }, set(v) { const c = this.$c.slice(); c[i] = +v; this.$c = c; } });
});
$.def('flash.geom.ColorTransform', ColorTransform);
$.ColorTransform = ColorTransform;
$.cid = [1, 1, 1, 1, 0, 0, 0, 0];
$.cmul = (p, c) => (c === $.cid ? p : p === $.cid ? c : [p[0] * c[0], p[1] * c[1], p[2] * c[2], p[3] * c[3], p[0] * c[4] + p[4], p[1] * c[5] + p[5], p[2] * c[6] + p[6], p[3] * c[7] + p[7]]);

// ---- Divers

$.def('flash.system.Security', class Security extends Obj { static allowDomain() {} static allowInsecureDomain() {} static loadPolicyFile() {} static showSettings() {} });
Object.assign(root.flash$system$Security, { sandboxType: 'remote', REMOTE: 'remote', LOCAL_TRUSTED: 'localTrusted' });
$.def('flash.system.SecurityDomain', class SecurityDomain extends Obj {});
root.flash$system$SecurityDomain.currentDomain = null;
$.def('flash.system.Capabilities', class Capabilities extends Obj {});
Object.assign(root.flash$system$Capabilities, { version: 'WIN 32,0,0,0', playerType: 'PlugIn', language: 'fr', os: 'Windows', isDebugger: false, hasAudio: true, hasMP3: true, screenResolutionX: 1920, screenResolutionY: 1080 });
$.def('flash.system.System', class System extends Obj { static setClipboard(t) { if (navigator.clipboard) navigator.clipboard.writeText(t).catch(() => {}); } static gc() {} static get totalMemory() { return 0; } });
class ApplicationDomain extends Obj {
    constructor() { super(); this.$D = null; }
    $ctor(parent = null) { this.$D = Object.create(parent ? parent.$D : root); }
    get parentDomain() { const p = Object.getPrototypeOf(this.$D); return p && p !== root ? ApplicationDomain.$of(p) : null; }
    getDefinition(n) { return $.lookup(this.$D, n); }
    hasDefinition(n) { return $.name(n) in this.$D; }
    static $of(D) { const d = new ApplicationDomain(); d.$D = D; return d; }
    static get currentDomain() { return ApplicationDomain.$of($.mainDomain || root); }
}
$.def('flash.system.ApplicationDomain', ApplicationDomain);
$.def('flash.system.LoaderContext', class LoaderContext extends Obj {
    constructor() { super(); this.checkPolicyFile = false; this.applicationDomain = null; this.securityDomain = null; this.allowCodeImport = true; }
    $ctor(check = false, domain = null, sec = null) { this.checkPolicyFile = check; this.applicationDomain = domain; this.securityDomain = sec; }
});
})(typeof window === 'undefined' ? globalThis : window);
