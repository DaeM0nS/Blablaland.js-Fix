/* Sons : Web Audio pour les bruitages, <audio> pour les musiques et les flux. */
(function (global) {
'use strict';
const $ = global.Bbl, root = $.root;

let ctx = null, master = null;
const active = new Set();
function audio() {
    if (ctx) return ctx;
    ctx = new AudioContext(); master = ctx.createGain(); master.connect(ctx.destination);
    // le navigateur n'autorise le son qu'apres une action du joueur
    const wake = () => { if (ctx.state === 'suspended') ctx.resume(); };
    ['pointerdown', 'keydown'].forEach((t) => window.addEventListener(t, wake, true));
    return ctx;
}
const buffers = new Map();
const load = (u) => {
    if (!buffers.has(u)) buffers.set(u, fetch(u).then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); }).then((b) => audio().decodeAudioData(b)).catch((e) => { console.error('son ' + u, e); return null; }));
    return buffers.get(u);
};

class SoundTransform extends $.Obj {
    constructor() { super(); this.volume = 1; this.pan = 0; }
    $ctor(v = 1, p = 0) { this.volume = +v; this.pan = +p; }
    get leftToLeft() { return 1; } get rightToRight() { return 1; }
}
$.def('flash.media.SoundTransform', SoundTransform);
const st = (t) => { const s = new SoundTransform(); if (t) { s.volume = t.volume; s.pan = t.pan; } return s; };

class SoundChannel extends $.EventDispatcher {
    constructor() { super(); this.$t = new SoundTransform(); this.$g = null; this.$node = null; this.$el = null; this.$done = false; this.$from = 0; this.$at = 0; this.leftPeak = 0; this.rightPeak = 0; }
    $open() {
        const c = audio(); this.$gain = c.createGain(); this.$pan = c.createStereoPanner(); this.$gain.connect(this.$pan); this.$pan.connect(master); this.$vol(); active.add(this);
    }
    $vol() { if (this.$gain) { const v = this.$t.volume; this.$gain.gain.value = Number.isFinite(v) ? Math.max(0, v) : 0; this.$pan.pan.value = Math.max(-1, Math.min(1, this.$t.pan || 0)); } if (this.$el && !this.$gain) this.$el.volume = Math.max(0, Math.min(1, this.$t.volume * mix.volume || 0)); }
    get soundTransform() { return st(this.$t); }
    set soundTransform(t) { this.$t = st(t); this.$vol(); }
    get position() { if (this.$el) return this.$el.currentTime * 1000; if (this.$end !== undefined) return this.$end; return this.$at ? this.$from + (ctx.currentTime - this.$at) * 1000 : this.$from; }
    stop() {
        if (this.$done) return; this.$end = this.position; this.$done = true; active.delete(this);
        if (this.$node) { this.$node.onended = null; try { this.$node.stop(); } catch (e) { /* pas encore commence */ } this.$node.disconnect(); }
        if (this.$el) { this.$el.onended = this.$el.onerror = null; this.$el.pause(); this.$el.removeAttribute('src'); this.$el.load(); }
        if (this.$gain) { this.$gain.disconnect(); this.$pan.disconnect(); }
    }
    $finish() { if (this.$done) return; this.stop(); this.$emit('soundComplete'); }
}
$.def('flash.media.SoundChannel', SoundChannel);

function play(url, long, from, loops, t, seconds) {
    const ch = new SoundChannel(); ch.$t = st(t); ch.$from = from;
    if (long) {
        const el = ch.$el = new Audio(url); el.volume = Math.max(0, Math.min(1, ch.$t.volume * mix.volume || 0)); let left = loops; active.add(ch);
        if (from) el.currentTime = from / 1000;
        el.onended = () => { if (--left > 0) { el.currentTime = from / 1000; el.play().catch(() => {}); } else ch.$finish(); };
        el.onerror = () => ch.$finish();
        const go = () => el.play().catch((e) => { if (e.name === 'NotAllowedError' && !ch.$done) window.addEventListener('pointerdown', () => { if (!ch.$done) go(); }, { once: true, capture: true }); });
        go();
        return ch;
    }
    ch.$open();
    load(url).then((b) => {
        if (ch.$done) return;
        if (!b) { ch.$finish(); return; }
        const n = ch.$node = ctx.createBufferSource(); n.buffer = b; n.connect(ch.$gain); n.onended = () => ch.$finish();
        const end = seconds ? Math.min(b.duration, Math.max(0.01, seconds)) : b.duration, s = Math.min(from / 1000, end);
        ch.$at = ctx.currentTime;
        if (loops > 1) { n.loop = true; n.loopStart = s; n.loopEnd = end; n.start(0, s); if (loops < 10000) n.stop(ctx.currentTime + (end - s) * loops); } else n.start(0, s);
    });
    return ch;
}

class Sound extends $.EventDispatcher {
    constructor() { super(); this.$url = null; this.$s = 0; this.bytesLoaded = 0; this.bytesTotal = 0; this.isBuffering = false; this.id3 = null; }
    $pre() { const s = this.constructor.$sym; const d = s && s.swf.sym[s.id]; if (d) { this.$url = d.u; this.$s = d.s; this.$emb = true; if (d.s < 20) load(d.u); } }
    $ctor(req = null, c = null) { if (req) this.load(req, c); }
    get url() { return this.$url; }
    get length() { return this.$s * 1000; }
    load(req) {
        this.$url = $.resolve(req.url);
        const a = this.$a = new Audio(); a.preload = 'metadata';
        a.onloadedmetadata = () => { this.$emit('open'); if (a.duration === Infinity) return this.close(); // flux sans fin : la web radio
            this.$s = isFinite(a.duration) ? a.duration : 0; this.bytesLoaded = this.bytesTotal = 1; this.$emit('complete'); };
        a.onerror = () => { this.$bad = true; this.dispatchEvent($.n(root.flash$events$IOErrorEvent, 'ioError', false, false, 'Error #2032')); };
        a.src = this.$url;
    }
    play(from = 0, loops = 0, t = null) { if (!this.$url) return null; return play(this.$url, !this.$emb || this.$s >= 20, +from || 0, Math.max(1, loops | 0), t, this.$emb ? this.$s : 0); }
    close() { if (this.$a) { this.$a.onerror = null; this.$a.removeAttribute('src'); this.$a.load(); this.$a = null; } }
    extract() { return 0; }
}
$.def('flash.media.Sound', Sound);
$.def('flash.media.SoundLoaderContext', class SoundLoaderContext extends $.Obj {});
const mix = new SoundTransform();
$.def('flash.media.SoundMixer', class SoundMixer extends $.Obj {
    static stopAll() { for (const c of [...active]) c.stop(); }
    static get soundTransform() { return st(mix); }
    static set soundTransform(t) { mix.volume = isFinite(t.volume) ? t.volume : 1; mix.pan = t.pan; audio(); master.gain.value = Math.max(0, mix.volume); active.forEach((c) => c.$vol()); }
    static computeSpectrum(b) { b.length = 2048; b.position = 0; }
    static areSoundsInaccessible() { return false; }
});

const playing = new Map(); // sons lances par les animations
$.startSound = (mc, p) => {
    if (!mc.stage) return;
    const d = mc.$swf.sym[p.s]; if (!d || d.t !== 6) return;
    const cur = playing.get(d);
    if (p.i.stop) { if (cur) cur.stop(); return; }
    if (p.i.once && cur && !cur.$done) return;
    const t = new SoundTransform(); if (p.i.vol !== undefined) t.volume = p.i.vol;
    for (let o = mc; o; o = o.$parent) if (o.soundTransform) t.volume *= o.soundTransform.volume;
    playing.set(d, play(d.u, d.s >= 20, (p.i.in || 0) * 1000, p.i.loops || 1, t, d.s));
};
$.buttonSound = (b, i) => { const s = b.$sym && b.$sym.snd && b.$sym.snd[i]; if (s) { const d = b.$swf.sym[s[0]]; if (d) play(d.u, false, 0, s[1].loops || 1, null, d.s); } };
})(typeof window === 'undefined' ? globalThis : window);
