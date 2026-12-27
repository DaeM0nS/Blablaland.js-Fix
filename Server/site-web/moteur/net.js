/* Reseau et chargement : fichiers convertis, requetes HTTP, socket du jeu, stockage local. */
(function (global) {
'use strict';
const $ = global.Bbl, root = $.root, R = $.R;
const ev = (o, t) => o.$emit(t);
const ioError = (o, m) => { const e = $.n(root.flash$events$IOErrorEvent, 'ioError', false, false, m || 'Error #2032: Stream Error.'); e.errorID = 2032; if (o.hasEventListener('ioError')) o.dispatchEvent(e); else console.warn(m); };
const progress = (o, l, t) => { if (o.hasEventListener('progress')) o.dispatchEvent($.n(root.flash$events$ProgressEvent, 'progress', false, false, l, t)); };

$.config = { base: null, socket: null };
$.resolve = (u) => new URL(u, new URL($.config.base || '', document.baseURI)).href;

// ---- Fichiers convertis (data/.../*.js)

class Swf {
    constructor(m, D, info) {
        this.sym = m.sym; this.info = info; this.D = D; this.byId = new Map(); this.img = {}; this.bmp = {}; this.meta = m;
        const own = Object.hasOwn(D, '$symbols') ? D.$symbols : (D.$symbols = Object.create(null));
        for (const n in m.classes) { this.byId.set(m.classes[n], n); own[n] = own[n] || { swf: this, id: m.classes[n] }; }
        D.$info = info;
        // recherche par nom depuis ce fichier
        Object.defineProperty(D, 'flash$utils$getDefinitionByName', { value: (n) => $.lookup(D, n), configurable: true, writable: true });
        m.code($, D);
    }
    classOf(id) { const n = this.byId.get(+id); return n === undefined ? null : this.D[n]; }
    source(id) { return this.img[id] || null; }
    // Image utilisee en remplissage
    image(id) { if (!this.img[id]) return null; if (!this.bmp[id]) { const b = this.bmp[id] = $.BitmapData.$of(this.img[id]); b.$shared = true; } return this.bmp[id]; }
    bitmap(id) { const C = this.classOf(id); if (C && C.prototype instanceof $.BitmapData) return $.n(C, 0, 0); const s = this.img[id]; if (!s) return null; const b = $.BitmapData.$of(s); b.$shared = true; return b; }
}
const images = new Map();
const image = (u) => {
    if (!images.has(u)) images.set(u, new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { console.error('image ' + u); ok(null); }; i.src = u; }));
    return images.get(u);
};
async function readImages(m) {
    const out = {};
    await Promise.all(Object.keys(m.sym).filter((k) => m.sym[k].t === 5).map(async (k) => {
        const s = m.sym[k], [i, a] = await Promise.all([image(s.u), s.a ? image(s.a) : null]);
        if (!i) return;
        const c = R.canvas(s.w, s.h), x = c.getContext('2d'); x.drawImage(i, 0, 0);
        if (a) {
            const t = R.canvas(s.w, s.h).getContext('2d'); t.drawImage(a, 0, 0);
            const p = x.getImageData(0, 0, s.w, s.h), q = t.getImageData(0, 0, s.w, s.h).data, d = p.data;
            for (let j = 0; j < d.length; j += 4) { const v = q[j]; if (v && v < 255) { d[j] = d[j] * 255 / v; d[j + 1] = d[j + 1] * 255 / v; d[j + 2] = d[j + 2] * 255 / v; } d[j + 3] = v; }
            x.putImageData(p, 0, 0);
        }
        out[k] = c;
    }));
    return out;
}
// Evalue un fichier converti et prepare ses images
async function openSwf(text, D, info, url) {
    const m = (0, eval)(text + (url ? '\n//# sourceURL=' + url.replace(/\?.*/, '') : ''));
    const img = await readImages(m);
    const s = new Swf(m, D, info); s.img = img;
    return s;
}
function rootOf(swf, parent) {
    const id = 0;
    let made = null;
    swf.info.$content = null;
    $.create(swf, id, (o) => { made = o; o.$isRoot = true; o.$info = swf.info; swf.info.$content = o; if (parent) { parent.$ch.push(o); o.$parent = parent; o.$name = o.$name || 'root1'; } });
    if (parent) { parent.$inv(); made.dispatchEvent($.n($.Event, 'added', true)); if (parent.stage) { const st = (o) => { o.$emit('addedToStage'); if (o.$ch) o.$ch.slice().forEach(st); }; st(made); } }
    return made;
}

class LoaderInfo extends $.EventDispatcher {
    constructor() { super(); this.$content = null; this.loader = null; this.url = ''; this.loaderURL = ''; this.bytesLoaded = 0; this.bytesTotal = 0; this.parameters = {}; this.contentType = null; this.applicationDomain = null; this.width = 0; this.height = 0; this.frameRate = 25; this.$raw = null; this.sharedEvents = new $.EventDispatcher(); this.childAllowsParent = this.parentAllowsChild = this.sameDomain = true; this.actionScriptVersion = 3; this.swfVersion = 32; }
    get content() { return this.$content; }
    get bytes() { return this.$raw ? $.ByteArray.$from(this.$raw) : null; }
}
$.def('flash.display.LoaderInfo', LoaderInfo);
const query = (u) => { const o = {}; const i = u.indexOf('?'); if (i >= 0) new URLSearchParams(u.slice(i + 1)).forEach((v, k) => { if (k) o[k] = v; }); return o; };

class Loader extends $.Container {
    constructor() { super(); this.$li = new LoaderInfo(); this.$li.loader = this; this.$n = 0; }
    get contentLoaderInfo() { return this.$li; }
    get content() { return this.$li.$content; }
    load(req, c = null) {
        const u = $.resolve(req.url), n = ++this.$n;
        this.$reset(); this.$li.url = u; this.$li.loaderURL = $.main ? $.main.url : u;
        fetch(u, reqInit(req)).then(async (r) => {
            if (!r.ok) throw new Error(`HTTP ${r.status} ${u}`);
            const b = new Uint8Array(await r.arrayBuffer());
            if (n === this.$n) await this.$take(b, c, u, n);
        }).catch((e) => { if (n === this.$n) ioError(this.$li, String(e.message)); });
    }
    loadBytes(b, c = null) { const n = ++this.$n; this.$reset(); this.$li.url = $.main ? $.main.url : ''; this.$take(b.$bytes.slice(), c, '', n).catch((e) => { console.error(e); if (n === this.$n) ioError(this.$li, e.message); }); }
    $reset() { if (this.$li.$content) { this.removeChild(this.$li.$content); this.$li.$content = null; } }
    async $take(b, c, u, n) {
        const li = this.$li; li.$raw = b; li.bytesLoaded = li.bytesTotal = b.length; li.parameters = query(u);
        await Promise.resolve(); ev(li, 'open'); progress(li, b.length, b.length);
        if (b[0] === 0x28 && b[1] === 0x7b) { // « ({ » : fichier converti
            const D = c && c.applicationDomain ? c.applicationDomain.$D : Object.create($.mainDomain || root);
            li.applicationDomain = root.flash$system$ApplicationDomain.$of(D); li.contentType = 'application/x-shockwave-flash';
            const s = await openSwf(new TextDecoder().decode(b), D, li, u); if (n !== this.$n) return;
            li.width = s.meta.w; li.height = s.meta.h; li.frameRate = s.meta.fps;
            rootOf(s, this); $.flushScripts();
        } else {
            const i = await createImageBitmap(new Blob([b])); if (n !== this.$n) return;
            const cv = R.canvas(i.width, i.height); cv.getContext('2d').drawImage(i, 0, 0);
            const o = $.n($.Bitmap, $.BitmapData.$of(cv)); li.$content = o; li.width = i.width; li.height = i.height; this.$insert(o, 0);
        }
        ev(li, 'init'); ev(li, 'complete');
    }
    unload() { this.$n++; ev(this.$li, 'unload'); this.$reset(); }
    unloadAndStop() { this.unload(); }
    close() { this.$n++; }
}
$.def('flash.display.Loader', Loader);

// ---- Requetes

$.def('flash.net.URLRequest', class URLRequest extends $.Obj { constructor() { super(); this.url = ''; this.method = 'GET'; this.data = null; this.contentType = 'application/x-www-form-urlencoded'; this.requestHeaders = []; this.digest = null; } $ctor(u = '') { this.url = u; } });
$.def('flash.net.URLRequestHeader', class URLRequestHeader extends $.Obj { constructor() { super(); this.name = ''; this.value = ''; } $ctor(n = '', v = '') { this.name = n; this.value = v; } });
$.enums('flash.net.URLRequestMethod', { GET: 'GET', POST: 'POST', PUT: 'PUT', DELETE: 'DELETE' });
$.enums('flash.net.URLLoaderDataFormat', { TEXT: 'text', BINARY: 'binary', VARIABLES: 'variables' });
class URLVariables extends $.Obj {
    $ctor(s = null) { if (s) this.decode(s); }
    decode(s) { String(s).split('&').forEach((p) => { if (!p) return; const i = p.indexOf('='); if (i < 0) { const e = new Error('Error #2101: chaine de variables invalide.'); e.errorID = 2101; throw e; } const d = (t) => { try { return decodeURIComponent(t.replace(/\+/g, ' ')); } catch (e) { return unescape(t); } }; this[d(p.slice(0, i))] = d(p.slice(i + 1)); }); }
    toString() { return $.keys(this).map((k) => { const v = this[k]; return (Array.isArray(v) ? v : [v]).map((q) => encodeURIComponent(k) + '=' + encodeURIComponent(q)).join('&'); }).join('&'); }
}
$.def('flash.net.URLVariables', URLVariables);

const reqInit = (r) => {
    const o = { method: r.method || 'GET', credentials: 'same-origin' };
    if (r.data !== null && r.data !== undefined && o.method !== 'GET') { const b = r.data.$bytes; o.body = b || String(r.data); o.headers = { 'Content-Type': b ? 'application/octet-stream' : r.contentType }; }
    (r.requestHeaders || []).forEach((h) => { o.headers = { ...o.headers, [h.name]: h.value }; });
    return o;
};
const reqUrl = (r) => { let u = $.resolve(r.url); if (r.data && (r.method || 'GET') === 'GET' && !r.data.$bytes) { const q = String(r.data); if (q) u += (u.includes('?') ? '&' : '?') + q; } return u; };

$.def('flash.net.URLLoader', class URLLoader extends $.EventDispatcher {
    constructor() { super(); this.data = null; this.dataFormat = 'text'; this.bytesLoaded = 0; this.bytesTotal = 0; this.$n = 0; }
    $ctor(r = null) { if (r) this.load(r); }
    load(r) {
        const n = ++this.$n, u = reqUrl(r);
        fetch(u, reqInit(r)).then(async (q) => {
            const b = new Uint8Array(await q.arrayBuffer()); if (n !== this.$n) return;
            if (!q.ok) throw new Error(`HTTP ${q.status} ${u}`);
            this.bytesLoaded = this.bytesTotal = b.length; ev(this, 'open'); progress(this, b.length, b.length);
            if (this.dataFormat === 'binary') this.data = $.ByteArray.$from(b);
            else { const t = new TextDecoder().decode(b); if (this.dataFormat === 'variables') { try { this.data = $.n(URLVariables, t); } catch (e) { this.data = null; console.error(u, e.message); } } else this.data = t; }
            ev(this, 'complete');
        }).catch((e) => { if (n === this.$n) ioError(this, String(e.message)); });
    }
    close() { this.$n++; }
});

$.navigate = (u, w) => {
    if (/^\s*javascript:/i.test(u)) return;
    u = new URL(u, document.baseURI).href;
    if (!/^(https?|mailto):/.test(u)) return;
    if (!w || w === '_self' || w === '_top' || w === '_parent') window.top.location.href = u; else window.open(u, w === '_blank' ? '_blank' : w, 'noopener');
};
$.fnDef('flash.net.navigateToURL', (r, w = '_blank') => $.navigate(r.method === 'GET' && r.data ? reqUrl(r) : r.url, w));
$.fnDef('flash.net.sendToURL', (r) => { fetch(reqUrl(r), reqInit(r)).catch(() => {}); });
$.fnDef('flash.net.registerClassAlias', () => {});

// ---- Socket du jeu, relayee par le serveur du site

$.def('flash.net.Socket', class Socket extends $.EventDispatcher {
    constructor() { super(); this.$in = new $.ByteArray(); this.$out = new $.ByteArray(); this.$ws = null; this.connected = false; this.timeout = 20000; this.objectEncoding = 3; }
    $ctor(h = null, p = 0) { if (h) this.connect(h, p); }
    connect(host, port) {
        this.close();
        const ws = this.$ws = new WebSocket($.config.socket(port)); ws.binaryType = 'arraybuffer';
        let ok = false;
        ws.onopen = () => { ok = this.connected = true; ev(this, 'connect'); };
        ws.onmessage = (m) => {
            const b = new Uint8Array(m.data), i = this.$in;
            // retire ce qui est deja lu
            if (i.position) { const r = i.$b.slice(i.position, i.$len); i.$b = new Uint8Array(Math.max(1024, r.length * 2)); i.$b.set(r); i.$len = r.length; i.position = 0; }
            i.$room(i.$len + b.length); i.$b.set(b, i.$len); i.$len += b.length;
            this.dispatchEvent($.n(root.flash$events$ProgressEvent, 'socketData', false, false, b.length, 0));
        };
        ws.onclose = () => { if (this.$ws !== ws) return; this.$ws = null; this.connected = false; if (ok) ev(this, 'close'); else ioError(this, 'Error #2031: Socket Error.'); };
    }
    close() { const w = this.$ws; this.$ws = null; this.connected = false; this.$in = new $.ByteArray(); this.$out = new $.ByteArray(); if (w) w.close(); }
    flush() { const o = this.$out; if (o.$len && this.connected) this.$ws.send(o.$b.slice(0, o.$len)); o.clear(); }
    get bytesAvailable() { return this.$in.bytesAvailable; }
    get bytesPending() { return this.$out.$len; }
    get endian() { return this.$in.endian; } set endian(v) { this.$in.endian = this.$out.endian = v; }
});
for (const k of Object.getOwnPropertyNames($.ByteArray.prototype)) if (/^(read|write)[A-Z]/.test(k)) { const side = k[0] === 'r' ? '$in' : '$out'; root.flash$net$Socket.prototype[k] = function (...a) { return this[side][k](...a); }; }

// ---- Stockage local

const shared = new Map();
class SharedObject extends $.EventDispatcher {
    constructor() { super(); this.data = {}; this.size = 0; this.client = this; }
    static getLocal(name, path = null) {
        const k = 'bbl:' + (path || '') + ':' + name; if (shared.has(k)) return shared.get(k);
        const s = new SharedObject(); s.$k = k; try { s.data = JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { s.data = {}; }
        shared.set(k, s); return s;
    }
    flush() { try { localStorage.setItem(this.$k, $.json(this.data)); return 'flushed'; } catch (e) { return 'pending'; } }
    clear() { this.data = {}; try { localStorage.removeItem(this.$k); } catch (e) { /* stockage refuse */ } }
    close() {} setProperty(k, v) { this.data[k] = v; } setDirty() {}
}
$.def('flash.net.SharedObject', SharedObject);
$.saveShared = () => shared.forEach((s) => { if (Object.keys(s.data).length) s.flush(); });
$.enums('flash.net.SharedObjectFlushStatus', { FLUSHED: 'flushed', PENDING: 'pending' });

$.def('flash.net.LocalConnection', class LocalConnection extends $.EventDispatcher {
    constructor() { super(); this.client = this; this.$c = null; this.domain = 'localhost'; }
    allowDomain() {} allowInsecureDomain() {}
    connect(n) { this.$c = new BroadcastChannel('bbl-' + n); this.$c.onmessage = (m) => { const [f, a] = m.data; const c = this.client; if (c && typeof c[f] === 'function' && !f.startsWith('$')) $.guard(c[f], c, a); }; }
    send(n, f, ...a) { const c = new BroadcastChannel('bbl-' + n); c.postMessage([f, a]); c.close(); setTimeout(() => { if (this.hasEventListener('status')) this.dispatchEvent($.n(root.flash$events$StatusEvent, 'status', false, false, '', 'status')); }, 0); }
    close() { if (this.$c) this.$c.close(); this.$c = null; }
});

$.def('flash.net.FileFilter', class FileFilter extends $.Obj { $ctor(d, e) { this.description = d; this.extension = e; } });
$.def('flash.net.FileReference', class FileReference extends $.EventDispatcher {
    constructor() { super(); this.name = ''; this.size = 0; this.type = ''; this.data = null; this.$file = null; }
    browse(t) { const i = document.createElement('input'); i.type = 'file'; if (t) i.accept = t.map((f) => f.extension.replace(/\*/g, '').replace(/;/g, ',')).join(','); i.onchange = () => { this.$file = i.files[0]; if (this.$file) { this.name = this.$file.name; this.size = this.$file.size; this.type = '.' + this.name.split('.').pop(); ev(this, 'select'); } }; i.oncancel = () => ev(this, 'cancel'); i.click(); return true; }
    load() { this.$file.arrayBuffer().then((b) => { this.data = $.ByteArray.$from(new Uint8Array(b)); ev(this, 'complete'); }); }
    save(d, n = 'fichier') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([d && d.$bytes ? d.$bytes : String(d)])); a.download = n; a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); ev(this, 'complete'); }, 1000); }
    upload(r, f = 'Filedata') { const d = new FormData(); if (r.data) $.keys(r.data).forEach((k) => d.append(k, r.data[k])); d.append('Filename', this.name); d.append(f, this.$file, this.name); fetch($.resolve(r.url), { method: 'POST', body: d }).then(async (q) => { if (!q.ok) throw new Error('HTTP ' + q.status); const t = await q.text(); ev(this, 'complete'); this.dispatchEvent($.n(root.flash$events$DataEvent, 'uploadCompleteData', false, false, t)); }).catch((e) => ioError(this, e.message)); }
    cancel() {}
});
$.def('flash.external.ExternalInterface', class ExternalInterface extends $.Obj {
    static get available() { return true; } static get objectID() { return $.element ? $.element.id : null; }
    static call(f, ...a) { let o = window, p = null; for (const k of String(f).split('.')) { p = o; o = o && o[k]; } return typeof o === 'function' ? o.apply(p, a) : null; }
    static addCallback(n, f) { if ($.element) $.element[n] = f; }
});
root.flash$external$ExternalInterface.marshallExceptions = false;
$.openSwf = openSwf; $.rootOf = rootOf; $.LoaderInfo = LoaderInfo;
})(typeof window === 'undefined' ? globalThis : window);
