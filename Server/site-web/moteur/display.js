/* Objets affiches : arbre, animations (MovieClip), boutons, scene, souris et clavier. */
(function (global) {
'use strict';
const $ = global.Bbl, root = $.root, R = $.R, mul = $.mul, inv = $.inv, app = $.app;
const ID = [1, 0, 0, 1, 0, 0];
const DEG = 180 / Math.PI;
const twip = (v) => Math.round(v * 20) / 20;

const growTo = (b, x, y) => { if (x < b[0]) b[0] = x; if (y < b[1]) b[1] = y; if (x > b[2]) b[2] = x; if (y > b[3]) b[3] = y; };
// Etend b au rectangle r (x0,y0,x1,y1) transforme par m
function addBox(b, r, m) {
    if (!b) b = [Infinity, Infinity, -Infinity, -Infinity];
    for (let i = 0; i < 4; i++) { const x = r[i & 1 ? 2 : 0], y = r[i & 2 ? 3 : 1]; growTo(b, m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]); }
    return b;
}

let count = 0;
class DisplayObject extends $.EventDispatcher {
    constructor() {
        super();
        this.$parent = null; this.$m = ID; this.$cx = $.cid; this.$vis = true; this.$mask = null; this.$isMask = 0; this.$filters = null; this.$blend = 'normal';
        this.$cache = false; this.$cc = null; this.$v = 0; this.$sc = null; this.$clip = 0; this.$depth = undefined; this.$touched = false; this.$scroll = null; this.$name = null; this.$info = null; this.$swf = null; this.$sym = null;
    }
    // Rattache l'objet a son dessin d'origine
    $pre() {
        const s = pending || this.constructor.$sym; pending = null;
        if (s) { this.$swf = s.swf; this.$sym = s.swf.sym[s.id]; if (!this.$info) this.$info = s.swf.info; this.$build(s.id); }
        else if (this.constructor.$D && this.constructor.$D.$info) this.$info = this.constructor.$D.$info;
    }
    $build() {}
    $paint() {}
    $selfBounds() { return null; }
    // Signale un changement visible a tous les parents
    $inv() { for (let o = this; o; o = o.$parent) o.$v++; }

    // Position, echelle et rotation
    $dec() {
        if (this.$sc) return this.$sc;
        const [a, b, c, d] = this.$m;
        const rx = Math.atan2(b, a), ry = Math.atan2(-c, d);
        return (this.$sc = { sx: Math.hypot(a, b), sy: Math.hypot(c, d), rx, ry });
    }
    $set(m, dec) { this.$m = m; this.$sc = dec || null; this.$inv(); }
    $re(s) { const m = this.$m; this.$touched = true; this.$set([s.sx * Math.cos(s.rx), s.sx * Math.sin(s.rx), -s.sy * Math.sin(s.ry), s.sy * Math.cos(s.ry), m[4], m[5]], s); }
    get x() { return this.$m[4]; }
    set x(v) { v = twip(+v); this.$touched = true; const m = this.$m; if (m[4] !== v && v === v) this.$set([m[0], m[1], m[2], m[3], v, m[5]], this.$sc); }
    get y() { return this.$m[5]; }
    set y(v) { v = twip(+v); this.$touched = true; const m = this.$m; if (m[5] !== v && v === v) this.$set([m[0], m[1], m[2], m[3], m[4], v], this.$sc); }
    get z() { return 0; } set z(v) {}
    get scaleX() { return this.$dec().sx; }
    set scaleX(v) { v = +v; const s = this.$dec(); if (v === v && s.sx !== v) this.$re({ ...s, sx: v }); }
    get scaleY() { return this.$dec().sy; }
    set scaleY(v) { v = +v; const s = this.$dec(); if (v === v && s.sy !== v) this.$re({ ...s, sy: v }); }
    get rotation() { return this.$dec().rx * DEG; }
    set rotation(v) { v = +v % 360; if (v !== v) return; if (v > 180) v -= 360; if (v < -180) v += 360; const s = this.$dec(), r = v / DEG; if (s.rx !== r) this.$re({ sx: s.sx, sy: s.sy, rx: r, ry: s.ry + r - s.rx }); }
    get alpha() { return this.$cx[3]; }
    set alpha(v) { v = +v; if (v !== v || this.$cx[3] === v) return; const c = this.$cx.slice(); c[3] = v; this.$touched = true; this.$cx = c; this.$inv(); }
    get visible() { return this.$vis; }
    set visible(v) { v = !!v; if (this.$vis !== v) { this.$vis = v; this.$inv(); } }
    get width() { const b = this.$bounds(this.$m); return b ? twip(b[2] - b[0]) : 0; }
    set width(v) { const s = this.$dec(), b = this.$bounds(ID); if (!b || !(b[2] - b[0])) return; const w = this.width; if (Math.abs(this.$m[1]) < 1e-9 && Math.abs(this.$m[2]) < 1e-9) this.$re({ ...s, sx: v / (b[2] - b[0]) }); else if (w) this.$re({ ...s, sx: s.sx * v / w }); }
    get height() { const b = this.$bounds(this.$m); return b ? twip(b[3] - b[1]) : 0; }
    set height(v) { const s = this.$dec(), b = this.$bounds(ID); if (!b || !(b[3] - b[1])) return; const h = this.height; if (Math.abs(this.$m[1]) < 1e-9 && Math.abs(this.$m[2]) < 1e-9) this.$re({ ...s, sy: v / (b[3] - b[1]) }); else if (h) this.$re({ ...s, sy: s.sy * v / h }); }
    get name() { return this.$name === null ? (this.$name = 'instance' + ++count) : this.$name; }
    set name(v) { this.$name = String(v); }
    get parent() { return this.$parent; }
    get stage() { let o = this; while (o.$parent) o = o.$parent; return o instanceof Stage ? o : null; }
    get root() { let o = this; if (o instanceof Stage) return o; while (o.$parent && !(o.$parent instanceof Stage) && !o.$isRoot) o = o.$parent; return o.$parent || o.$isRoot ? o : null; }
    get loaderInfo() { for (let o = this; o; o = o.$parent) if (o.$info) return o.$info; return null; }
    get mask() { return this.$mask; }
    set mask(v) { if (this.$mask) this.$mask.$isMask--; this.$mask = v || null; if (v) { v.$isMask++; v.$inv(); } this.$inv(); }
    get filters() { return this.$filters ? this.$filters.slice() : []; }
    set filters(v) { this.$filters = v && v.length ? v.map((f) => f.clone()) : null; this.$cc = null; this.$inv(); }
    get blendMode() { return this.$blend; }
    set blendMode(v) { this.$blend = v || 'normal'; this.$inv(); }
    get cacheAsBitmap() { return this.$cache || !!this.$filters; }
    set cacheAsBitmap(v) { this.$cache = !!v; if (!v) this.$cc = null; }
    get scrollRect() { return this.$scroll ? this.$scroll.clone() : null; }
    set scrollRect(v) { this.$scroll = v ? v.clone() : null; this.$inv(); }
    get opaqueBackground() { return null; } set opaqueBackground(v) {}
    get scale9Grid() { return null; } set scale9Grid(v) {}
    get transform() { return new Transform(this); }
    set transform(t) { this.$touched = true; this.$cx = t.$o.$cx; this.$set(t.$o.$m); }
    get accessibilityProperties() { return null; } set accessibilityProperties(v) {}

    $world() { let m = this.$m; for (let o = this.$parent; o; o = o.$parent) m = mul(o.$m, m); return m; }
    $bounds(m, fx) {
        let b = null;
        const s = this.$selfBounds(fx); if (s) b = addBox(b, s, m);
        return b;
    }
    getBounds(o) {
        const b = this.$bounds(o && o !== this ? mul(inv(o.$world()), this.$world()) : ID);
        return b ? $.rect(twip(b[0]), twip(b[1]), twip(b[2] - b[0]), twip(b[3] - b[1])) : $.rect(0, 0, 0, 0);
    }
    getRect(o) { return this.getBounds(o); }
    localToGlobal(p) { const q = app(this.$world(), p.x, p.y); return $.pt(q[0], q[1]); }
    globalToLocal(p) { const q = app(inv(this.$world()), p.x, p.y); return $.pt(q[0], q[1]); }
    get mouseX() { return this.$mouse()[0]; }
    get mouseY() { return this.$mouse()[1]; }
    $mouse() { return $.stage ? app(inv(this.$world()), $.stage.$mx, $.stage.$my) : [0, 0]; }
    // Point (en coordonnees locales) sur le dessin de l'objet
    $hit() { return false; }
    hitTestPoint(x, y, shape = false) {
        const m = this.$world();
        if (!shape) { const b = this.$bounds(m); return !!b && x >= b[0] && x < b[2] && y >= b[1] && y < b[3]; }
        const p = app(inv(m), x, y);
        return this.$hitDeep(p[0], p[1]);
    }
    $hitDeep(x, y) { return this.$hit(x, y); }
    hitTestObject(o) { const a = this.$bounds(this.$world()), b = o.$bounds(o.$world()); return !!a && !!b && a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3]; }
}
DisplayObject.$if = ['flash$display$IBitmapDrawable'];
$.def('flash.display.DisplayObject', DisplayObject);
$.DisplayObject = DisplayObject;

class Transform extends $.Obj {
    constructor(o) { super(); this.$o = o; }
    get matrix() { return new $.Matrix().$set(this.$o ? this.$o.$m : ID); }
    set matrix(m) { if (this.$o && m) { this.$o.$touched = true; const a = m.$arr; a[4] = twip(a[4]); a[5] = twip(a[5]); this.$o.$set(a); } }
    get colorTransform() { const c = new $.ColorTransform(); c.$c = this.$o ? this.$o.$cx.slice() : $.cid; return c; }
    set colorTransform(c) { if (this.$o && c) { this.$o.$touched = true; const k = c.$c; this.$o.$cx = R.isId(k) ? $.cid : k.slice(); this.$o.$inv(); } }
    get concatenatedMatrix() { return new $.Matrix().$set(this.$o.$world()); }
    get concatenatedColorTransform() { let c = this.$o.$cx; for (let o = this.$o.$parent; o; o = o.$parent) c = $.cmul(o.$cx, c); const t = new $.ColorTransform(); t.$c = c.slice(); return t; }
    get pixelBounds() { const b = this.$o.$bounds(this.$o.$world()); return b ? $.rect(b[0], b[1], b[2] - b[0], b[3] - b[1]) : $.rect(0, 0, 0, 0); }
    get matrix3D() { return null; } set matrix3D(v) {}
}
$.def('flash.geom.Transform', Transform);

// Forme du decor, sans interaction
class Shape extends DisplayObject {
    constructor() { super(); this.$g = null; }
    get graphics() { if (!this.$g) { this.$g = new $.Graphics(); this.$g.$o = this; } return this.$g; }
    $entries() { return this.$sym ? R.shapeEntries(this.$sym) : this.$g ? this.$g.$list : []; }
    $paint(x, m, c) { R.entries(x, this.$entries(), m, c, this.$swf); }
    $selfBounds() { return this.$sym ? this.$sym.b : this.$g && this.$g.$b; }
    $hit(x, y) { const b = this.$selfBounds(); return !!b && x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3] && R.hit(this.$entries(), x, y); }
}
$.def('flash.display.Shape', Shape);

class MorphShape extends DisplayObject {
    constructor() { super(); this.$ratio = 0; }
    $entries() { return R.morphEntries(this.$sym, this.$ratio); }
    $paint(x, m, c) { R.entries(x, this.$entries(), m, c, this.$swf); }
    $selfBounds() { const t = this.$ratio / 65535, e = this.$sym.e; return this.$sym.b.map((v, i) => v + (e[i] - v) * t); }
    $hit(x, y) { return R.hit(this.$entries(), x, y); }
}
$.def('flash.display.MorphShape', MorphShape);

class Bitmap extends DisplayObject {
    constructor() { super(); this.$bd = null; this.smoothing = false; this.pixelSnapping = 'auto'; }
    $ctor(b = null, snap = 'auto', smooth = false) { super.$ctor(); if (b) this.bitmapData = b; this.smoothing = !!smooth; }
    $build(id) { this.bitmapData = this.$swf.bitmap(id); }
    get bitmapData() { return this.$bd; }
    set bitmapData(b) {
        if (this.$bd && this.$bd.$own) this.$bd.$own.delete(this);
        this.$bd = b || null;
        if (b) (b.$own || (b.$own = new Set())).add(this);
        this.$inv();
    }
    $paint(x, m, c) {
        const b = this.$bd; if (!b || !b.$w) return;
        const im = R.tint(b.$cvs(), c, b);
        x.globalAlpha = R.imgAlpha(c);
        // sans agrandissement ni rotation : pose sur un pixel entier
        const flat = Math.abs(m[0] - 1) < 1e-4 && Math.abs(m[3] - 1) < 1e-4 && Math.abs(m[1]) < 1e-4 && Math.abs(m[2]) < 1e-4;
        x.imageSmoothingEnabled = this.smoothing;
        if (flat && this.pixelSnapping !== 'never') x.setTransform(1, 0, 0, 1, Math.round(m[4]), Math.round(m[5])); else x.setTransform(m[0], m[1], m[2], m[3], m[4], m[5]);
        x.drawImage(im, 0, 0); x.globalAlpha = 1;
    }
    $selfBounds() { return this.$bd ? [0, 0, this.$bd.$w, this.$bd.$h] : null; }
    $hit(x, y) { return !!this.$bd && x >= 0 && y >= 0 && x < this.$bd.$w && y < this.$bd.$h; }
}
$.def('flash.display.Bitmap', Bitmap);

class InteractiveObject extends DisplayObject {
    constructor() { super(); this.mouseEnabled = true; this.doubleClickEnabled = false; this.tabEnabled = false; this.tabIndex = -1; this.focusRect = null; this.contextMenu = null; this.needsSoftKeyboard = false; }
}
$.def('flash.display.InteractiveObject', InteractiveObject);

class DisplayObjectContainer extends InteractiveObject {
    constructor() { super(); this.$ch = []; this.mouseChildren = true; this.tabChildren = true; this.$g = null; }
    get numChildren() { return this.$ch.length; }
    getChildAt(i) { const c = this.$ch[i]; if (!c) { const e = new RangeError('Error #2006: index hors limites.'); e.errorID = 2006; throw e; } return c; }
    getChildByName(n) { return this.$ch.find((c) => c.name === n) || null; }
    getChildIndex(c) { const i = this.$ch.indexOf(c); if (i < 0) notChild(); return i; }
    contains(o) { for (; o; o = o.$parent) if (o === this) return true; return false; }
    addChild(c) { return this.addChildAt(c, this.$ch.length - (c && c.$parent === this ? 1 : 0)); }
    addChildAt(c, i) {
        if (!c) { const e = new TypeError('Error #2007: enfant nul.'); e.errorID = 2007; throw e; }
        for (let o = this; o; o = o.$parent) if (o === c) { const e = new RangeError('Error #2024: un objet ne peut pas se contenir.'); e.errorID = 2024; throw e; }
        if (i < 0 || i > this.$ch.length) { const e = new RangeError('Error #2006: index hors limites.'); e.errorID = 2006; throw e; }
        if (c.$parent === this) { this.$ch.splice(this.$ch.indexOf(c), 1); this.$ch.splice(i, 0, c); this.$inv(); return c; }
        if (c.$parent) c.$parent.removeChild(c);
        c.$depth = undefined; c.$clip = 0;
        this.$insert(c, i);
        return c;
    }
    $insert(c, i) {
        this.$ch.splice(i, 0, c); c.$parent = this; c.$inv();
        c.dispatchEvent($.n($.Event, 'added', true));
        if (this.stage) onStage(c, 'addedToStage');
    }
    removeChild(c) {
        const i = c ? this.$ch.indexOf(c) : -1; if (i < 0) notChild();
        c.dispatchEvent($.n($.Event, 'removed', true));
        if (this.stage) onStage(c, 'removedFromStage');
        const j = this.$ch.indexOf(c); if (j < 0) return c;
        this.$ch.splice(j, 1); c.$parent = null; this.$inv();
        if (c.$ch) orphan(c);
        return c;
    }
    removeChildAt(i) { return this.removeChild(this.getChildAt(i)); }
    removeChildren(a = 0, b = 0x7fffffff) { const l = this.$ch.slice(a, b + 1); l.forEach((c) => this.removeChild(c)); }
    setChildIndex(c, i) { const k = this.getChildIndex(c); this.$ch.splice(k, 1); this.$ch.splice(i, 0, c); this.$inv(); }
    swapChildrenAt(a, b) { const l = this.$ch; [l[a], l[b]] = [l[b], l[a]]; this.$inv(); }
    swapChildren(a, b) { this.swapChildrenAt(this.getChildIndex(a), this.getChildIndex(b)); }
    getObjectsUnderPoint(p) { const out = []; const rec = (o) => o.$ch.forEach((c) => { const q = app(inv(c.$world()), p.x, p.y); if (c.$hit(q[0], q[1])) out.push(c); if (c.$ch) rec(c); }); rec(this); return out; }
    $bounds(m, fx) {
        let b = super.$bounds(m, fx);
        for (const c of this.$ch) {
            if (fx && !c.$vis) continue;
            const k = c.$bounds(mul(m, c.$m), fx);
            if (k) {
                if (fx && c.$filters) { const g = R.margin(c.$filters, Math.max(1, Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2])))); k[0] -= g[0]; k[1] -= g[1]; k[2] += g[0]; k[3] += g[1]; }
                if (!b) b = k; else { growTo(b, k[0], k[1]); growTo(b, k[2], k[3]); }
            }
        }
        return b;
    }
    $hitDeep(x, y) {
        if (this.$hit(x, y)) return true;
        for (const c of this.$ch) { if (!c.$vis) continue; const p = app(inv(c.$m), x, y); if (c.$hitDeep(p[0], p[1])) return true; }
        return false;
    }
}
const notChild = () => { const e = new RangeError('Error #2025: cet objet n\'est pas un enfant.'); e.errorID = 2025; throw e; };
$.def('flash.display.DisplayObjectContainer', DisplayObjectContainer);

function onStage(o, type) {
    o.$emit(type);
    if (o.$ch) for (const c of o.$ch.slice()) if (c.$parent === o) onStage(c, type);
    if (o.$states) for (const s of o.$states) if (s) onStage(s, type);
}

class Sprite extends DisplayObjectContainer {
    constructor() { super(); this.buttonMode = false; this.useHandCursor = true; this.hitArea = null; this.soundTransform = null; this.$drag = null; }
    get graphics() { if (!this.$g) { this.$g = new $.Graphics(); this.$g.$o = this; } return this.$g; }
    $paint(x, m, c) { if (this.$g && this.$g.$list.length) R.entries(x, this.$g.$list, m, c, null); }
    $selfBounds() { return this.$g ? this.$g.$b : null; }
    $hit(x, y) { return !!this.$g && this.$g.$list.length > 0 && R.hit(this.$g.$list, x, y); }
    startDrag(center = false, bounds = null) { const p = this.$parent ? this.$parent.$mouse() : [0, 0]; dragging = { o: this, dx: center ? 0 : this.x - p[0], dy: center ? 0 : this.y - p[1], b: bounds }; }
    stopDrag() { if (dragging && dragging.o === this) dragging = null; }
    get dropTarget() { return null; }
    $build(id) { this.$timeline(id); }
    $timeline() { const f = this.$sym.f; if (f && f[0]) applyFrame(this, f[0], 1); }
}
let dragging = null;
$.def('flash.display.Sprite', Sprite);

// ---- Animations

let pending = null;      // symbole de l'objet en cours de creation
const scripts = [];      // animations dont le script d'image reste a executer
const orphans = new Set(); // animations hors de la scene : elles avancent aussi
function orphan(o) { if (!o.$orph) { o.$orph = true; orphans.add(new WeakRef(o)); } }

function create(swf, id, before) {
    const s = swf.sym[id]; if (!s) return null;
    const C = swf.classOf(id) || { 1: Shape, 2: MorphShape, 3: MovieClip, 4: SimpleButton, 5: Bitmap, 8: root.flash$text$StaticText, 9: root.flash$text$TextField }[s.t];
    if (!C) return null;
    const isBmp = s.t === 5 && !(C.prototype instanceof DisplayObject) && C !== Bitmap;
    const o = isBmp ? new Bitmap() : new C();
    if (before) before(o);
    pending = { swf, id };
    if (o.$pre) o.$pre();
    pending = null;
    if (isBmp) { o.$ctor(); return o; }
    $.guard(o.$ctor, o, []);
    return o;
}
$.create = create;

function setProps(o, p) {
    if (p.m && !o.$touched) o.$set(p.m);
    if (p.x && !o.$touched) { o.$cx = p.x; o.$inv(); }
    if (p.r !== undefined && o.$ratio !== undefined) { o.$ratio = p.r; o.$inv(); }
    if (p.k !== undefined) o.$clip = p.k;
    if (p.fl) { o.$filters = p.$fl || (p.$fl = R.filters(p.fl)); if (!o.$filters.length) o.$filters = null; o.$inv(); }
    if (p.bl) o.$blend = p.bl;
    if (p.ca) o.$cache = true;
    if (p.v !== undefined) o.visible = p.v;
}
const at = (mc, d) => { const l = mc.$ch; for (let i = 0; i < l.length; i++) if (l[i].$depth === d) return l[i]; return null; };

function put(mc, p, born) {
    let i = 0; const l = mc.$ch;
    while (i < l.length && !(l[i].$depth !== undefined && l[i].$depth > p.d)) i++;
    create(mc.$swf, p.c, (o) => {
        o.$depth = p.d; o.$char = p.c; o.$born = born;
        setProps(o, p);
        if (p.n) { o.$name = p.n; expose(mc, p.n, o); }
        l.splice(i, 0, o); o.$parent = mc; mc.$inv();
    });
    const o = at(mc, p.d);
    if (!o) return;
    o.dispatchEvent($.n($.Event, 'added', true));
    if (mc.stage) onStage(o, 'addedToStage');
}
// Un enfant nomme devient une propriete de son parent
function expose(mc, n, o) { if (!(n in MovieClip.prototype)) mc[n] = o; }
function drop(mc, o) {
    const i = mc.$ch.indexOf(o); if (i < 0) return;
    o.dispatchEvent($.n($.Event, 'removed', true));
    if (mc.stage) onStage(o, 'removedFromStage');
    const j = mc.$ch.indexOf(o); if (j >= 0) mc.$ch.splice(j, 1);
    o.$parent = null; mc.$inv();
    if (o.$name && mc[o.$name] === o) mc[o.$name] = null;
}
function applyFrame(mc, cmds, n) {
    for (const p of cmds) {
        if (typeof p === 'number') { const o = at(mc, p); if (o) drop(mc, o); } else if (p.s !== undefined) $.startSound(mc, p);
        else if (p.mv && p.c === undefined) { const o = at(mc, p.d); if (o) setProps(o, p); }
        else {
            const o = at(mc, p.d);
            if (o) {
                if (!p.mv) continue;
                // changement de dessin a la meme place : garde position et couleur
                const q = { m: o.$m, x: o.$cx, n: o.$name === null ? undefined : o.$name, ...p };
                if (mc.$swf.sym[p.c].t === 1 && o instanceof Shape && !mc.$swf.classOf(p.c)) { o.$sym = mc.$swf.sym[p.c]; o.$char = p.c; setProps(o, p); o.$inv(); continue; }
                drop(mc, o); put(mc, q, n);
            } else put(mc, p, n);
        }
    }
}
// Etat complet de l'image n, calcule depuis le debut
function stateAt(sym, n) {
    const st = new Map();
    for (let i = 0; i < n; i++) for (const p of sym.f[i] || []) {
        if (typeof p === 'number') st.delete(p); else if (p.s !== undefined) continue;
        else if (p.mv) { const q = st.get(p.d); if (q) st.set(p.d, { ...q, ...p, $fl: p.fl ? p.$fl : q.$fl, born: p.c === undefined ? q.born : i + 1 }); }
        else if (!st.has(p.d)) st.set(p.d, { ...p, born: i + 1 });
    }
    return st;
}

class MovieClip extends Sprite {
    constructor() { super(); this.$f = 1; this.$play = true; this.$total = 1; this.$fs = null; this.$run = false; this.enabled = true; this.trackAsMenu = false; }
    $build(id) { this.$total = Math.max(1, this.$sym.n); this.$sid = id; this.$timeline(id); this.$queue(); if (!this.$parent) orphan(this); }
    get currentFrame() { return this.$f; }
    get totalFrames() { return this.$total; }
    get framesLoaded() { return this.$total; }
    get isPlaying() { return this.$play; }
    get currentLabels() { const l = (this.$sym && this.$sym.l) || {}; return Object.keys(l).map((k) => { const f = new root.flash$display$FrameLabel(); f.name = k; f.frame = l[k]; return f; }).sort((a, b) => a.frame - b.frame); }
    get currentLabel() { let r = null; for (const l of this.currentLabels) if (l.frame <= this.$f) r = l.name; return r; }
    get currentFrameLabel() { const l = this.currentLabels.find((q) => q.frame === this.$f); return l ? l.name : null; }
    get currentScene() { return { name: 'Scene 1', labels: this.currentLabels, numFrames: this.$total }; }
    get scenes() { return [this.currentScene]; }
    play() { this.$play = true; }
    stop() { this.$play = false; }
    addFrameScript(...a) { if (!this.$fs) this.$fs = []; for (let i = 0; i < a.length; i += 2) this.$fs[a[i] + 1] = a[i + 1]; this.$queue(); }
    $queue() { if (this.$fs && this.$fs[this.$f] && !this.$q) { this.$q = true; scripts.push(this); } }
    $script() {
        this.$q = false;
        if (this.$run) { this.$again = true; return; }
        const f = this.$fs && this.$fs[this.$f]; if (!f) return;
        this.$run = true;
        do { this.$again = false; const g = this.$fs[this.$f]; if (g) $.guard(g, this, []); } while (this.$again);
        this.$run = false;
    }
    $frame(v) {
        if (v === undefined || v === null) return this.$f; // le client le fait parfois : on ne bouge pas
        if (typeof v === 'number') return Math.max(1, Math.min(this.$total, v | 0));
        const l = this.$sym && this.$sym.l; if (l && l[v] !== undefined) return l[v];
        if (/^\d+$/.test(v)) return Math.max(1, Math.min(this.$total, +v));
        const e = new ArgErr(`Error #2109: image ${v} introuvable.`); e.errorID = 2109; throw e;
    }
    gotoAndStop(f) { this.$play = false; this.$goto(this.$frame(f)); }
    gotoAndPlay(f) { this.$play = true; this.$goto(this.$frame(f)); }
    nextFrame() { this.$play = false; if (this.$f < this.$total) this.$goto(this.$f + 1); }
    prevFrame() { this.$play = false; if (this.$f > 1) this.$goto(this.$f - 1); }
    $goto(n) {
        if (n === this.$f) return;
        this.$show(n);
        // le script de la nouvelle image s'execute tout de suite, ou a la fin de celui en cours
        if (this.$q) { const i = scripts.indexOf(this); if (i >= 0) scripts.splice(i, 1); this.$q = false; }
        if (this.$fs && this.$fs[this.$f]) this.$script();
        flushScripts();
    }
    $show(n) {
        const prev = this.$f; this.$f = n;
        const f = this.$sym && this.$sym.f; if (!f) return;
        if (n === prev + 1) { applyFrame(this, f[n - 1] || [], n); return; }
        const st = stateAt(this.$sym, n);
        for (const o of this.$ch.slice()) if (o.$depth !== undefined) { const p = st.get(o.$depth); if (!p || p.c !== o.$char || p.born !== o.$born) drop(this, o); }
        for (const p of [...st.values()].sort((a, b) => a.d - b.d)) {
            const o = at(this, p.d);
            if (!o) put(this, p, p.born);
            else setProps(o, { x: $.cid, m: ID, ...p });
        }
        for (const p of f[n - 1] || []) if (p.s !== undefined) $.startSound(this, p);
    }
    $advance() {
        if (!this.$play || this.$total < 2) return;
        this.$show(this.$f < this.$total ? this.$f + 1 : 1);
        this.$queue();
    }
}
const ArgErr = class ArgumentError extends Error {};
$.def('flash.display.MovieClip', MovieClip);
$.def('flash.display.FrameLabel', class FrameLabel extends $.EventDispatcher { constructor() { super(); this.name = ''; this.frame = 0; } $ctor(n, f) { this.name = n; this.frame = f; } });
$.def('flash.display.Scene', class Scene extends $.Obj {});

let flushing = false;
function flushScripts() {
    if (flushing) return;
    flushing = true;
    try { for (let i = 0; scripts.length && i < 10000; i++) scripts.shift().$script(); } finally { flushing = false; }
}

// ---- Boutons

class SimpleButton extends InteractiveObject {
    constructor() { super(); this.$states = [null, null, null, null]; this.$st = 0; this.enabled = true; this.useHandCursor = true; this.trackAsMenu = false; this.soundTransform = null; }
    $ctor(a = null, b = null, c = null, d = null) { super.$ctor(); if (a) this.upState = a; if (b) this.overState = b; if (c) this.downState = c; if (d) this.hitTestState = d; }
    $build() {
        for (let i = 0; i < 4; i++) {
            const recs = this.$sym.r.filter((r) => r.s & 1 << i).sort((a, b) => a.d - b.d);
            const s = new Sprite(); s.$swf = this.$swf; s.$ctor();
            for (const r of recs) create(this.$swf, r.c, (o) => { setProps(o, { ...r }); o.$depth = r.d; s.$ch.push(o); o.$parent = s; });
            // une seule forme : l'etat est cette forme elle-meme
            const one = s.$ch.length === 1 ? s.$ch[0] : s;
            one.$parent = this; if (one !== s) one.$depth = undefined;
            this.$states[i] = one;
        }
    }
    get $cur() { return this.$states[this.$st]; }
    $go(i) { if (this.$st !== i) { this.$st = i; this.$inv(); } }
    $setState(i, o) { if (o && o.$parent && o.$parent.removeChild) o.$parent.removeChild(o); this.$states[i] = o; if (o) o.$parent = this; this.$inv(); }
    get upState() { return this.$states[0]; } set upState(o) { this.$setState(0, o); }
    get overState() { return this.$states[1]; } set overState(o) { this.$setState(1, o); }
    get downState() { return this.$states[2]; } set downState(o) { this.$setState(2, o); }
    get hitTestState() { return this.$states[3]; } set hitTestState(o) { this.$setState(3, o); }
    $paint(x, m, c) { const s = this.$cur; if (s) R.draw(x, s, m, c); }
    $bounds(m, fx) { const s = this.$cur; return s ? s.$bounds(mul(m, s.$m), fx) : null; }
    $hit(x, y) { const s = this.$states[3]; if (!s) return false; const p = app(inv(s.$m), x, y); return s.$hitDeep(p[0], p[1]); }
    $hitDeep(x, y) { const s = this.$cur; if (!s) return false; const p = app(inv(s.$m), x, y); return s.$hitDeep(p[0], p[1]); }
}
$.def('flash.display.SimpleButton', SimpleButton);

// ---- Scene

class Stage extends DisplayObjectContainer {
    constructor() { super(); this.$mx = 0; this.$my = 0; this.$w = 550; this.$h = 400; this.$focus = null; this.frameRate = 25; this.quality = 'HIGH'; this.scaleMode = 'showAll'; this.align = ''; this.showDefaultContextMenu = true; this.stageFocusRect = true; this.color = 0xffffff; this.displayState = 'normal'; this.$name = null; }
    get stageWidth() { return this.$w; } set stageWidth(v) {}
    get stageHeight() { return this.$h; } set stageHeight(v) {}
    get mouseX() { return this.$mx; }
    get mouseY() { return this.$my; }
    get focus() { return this.$focus; }
    set focus(o) { setFocus(o || null); }
    invalidate() { this.$render = true; }
}
$.def('flash.display.Stage', Stage);

function setFocus(o, fromMouse) {
    const s = $.stage, old = s.$focus; if (old === o) return;
    s.$focus = o;
    const ev = (t, on, rel) => on.dispatchEvent($.n(root.flash$events$FocusEvent, t, true, false, rel));
    if (old) { if (old.$blur) old.$blur(); ev('focusOut', old, o); }
    if (o && s.$focus === o) { if (o.$focusIn) o.$focusIn(fromMouse); ev('focusIn', o, old); }
}
$.setFocus = setFocus;

// ---- Souris

const inside = (o, x, y) => { const p = app(inv(o.$world()), x, y); return o.$hitDeep(p[0], p[1]); };
// Objet interactif le plus haut sous le point ; true = touche un dessin sans interaction
function pick(o, x, y, m) {
    const v = inv(m), p = app(v, x, y);
    if (o.$mask && !inside(o.$mask, x, y)) return null;
    if (o.$scroll) { if (p[0] < 0 || p[1] < 0 || p[0] > o.$scroll.width || p[1] > o.$scroll.height) return null; m = mul(m, [1, 0, 0, 1, -o.$scroll.x, -o.$scroll.y]); }
    if (o.hitArea) return inside(o.hitArea, x, y) ? (o.mouseEnabled ? o : null) : null;
    if (!o.$ch) { if (!o.$hit(p[0], p[1])) return null; return o instanceof InteractiveObject ? (o.mouseEnabled ? o : null) : true; }
    let behind = false;
    for (let i = o.$ch.length - 1; i >= 0; i--) {
        const c = o.$ch[i];
        if (!c.$vis || c.$isMask || c.$clip) continue;
        // decoupe par un masque de l'animation
        if (c.$depth !== undefined) { let cut = false; for (let j = i - 1; j >= 0; j--) { const k = o.$ch[j]; if (k.$clip && k.$depth !== undefined && k.$clip >= c.$depth && !inside(k, x, y)) { cut = true; break; } } if (cut) continue; }
        const r = pick(c, x, y, mul(m, c.$m));
        if (!r) continue;
        // un texte fixe pose sur un bouton ne doit pas l'empecher de recevoir le clic
        if (r === true) { if (o.mouseEnabled && !(c instanceof root.flash$text$StaticText)) return o; behind = true; continue; }
        if (o.mouseChildren) return r;
        if (o.mouseEnabled) return o;
    }
    behind;
    return o.mouseEnabled && !(o instanceof Stage) && o.$hit(p[0], p[1]) ? o : null;
}
$.pick = (x, y) => pick($.stage, x, y, ID) || $.stage;

let over = null, downOn = null, buttonDown = false, lastClick = { o: null, t: 0 }, mods = {};
function mouse(type, target, o = {}) {
    const p = app(inv(target.$world()), $.stage.$mx, $.stage.$my);
    const e = $.n(root.flash$events$MouseEvent, type, o.bubbles !== false, false, p[0], p[1], o.rel || null, mods.ctrlKey, mods.altKey, mods.shiftKey, buttonDown, o.delta || 0);
    e.$pt = [$.stage.$mx, $.stage.$my];
    if (o.bubbles !== false) e.$capture = true;
    target.dispatchEvent(e);
}
const parents = (o) => { const l = []; for (; o; o = o.$parent) l.push(o); return l; };
function updateOver() {
    const t = $.pick($.stage.$mx, $.stage.$my), old = over;
    if (old !== t) {
        over = t;
        if (old) {
            if (old instanceof SimpleButton) old.$go(0);
            mouse('mouseOut', old, { rel: t });
            const np = new Set(parents(t));
            for (const o of parents(old)) if (!np.has(o)) mouse('rollOut', o, { bubbles: false, rel: t });
        }
        const op = new Set(parents(old));
        for (const o of parents(t).reverse()) if (!op.has(o) && !(o instanceof Stage)) mouse('rollOver', o, { bubbles: false, rel: old });
        mouse('mouseOver', t, { rel: old });
        if (t instanceof SimpleButton) { const st = buttonDown ? (downOn === t ? 2 : 0) : 1; t.$go(st); if (st === 1 && !buttonDown) $.buttonSound(t, 1); }
    }
    $.cursor(cursorFor(t));
}
function cursorFor(t) {
    if (t.$cursor) return t.$cursor();
    if (t instanceof SimpleButton) return t.useHandCursor && t.enabled ? 'pointer' : 'default';
    for (let o = t; o; o = o.$parent) { if (o.buttonMode) return o.useHandCursor ? 'pointer' : 'default'; }
    return 'default';
}
$.input = {
    get over() { return over; },
    mods(e) { mods = { ctrlKey: e.ctrlKey, altKey: e.altKey, shiftKey: e.shiftKey }; },
    move(x, y) {
        if (x === $.stage.$mx && y === $.stage.$my) return;
        $.stage.$mx = x; $.stage.$my = y;
        if (dragging) {
            const { o, dx, dy, b } = dragging, p = o.$parent ? o.$parent.$mouse() : [x, y]; let a = p[0] + dx, c = p[1] + dy;
            if (b) { a = Math.max(b.x, Math.min(b.right, a)); c = Math.max(b.y, Math.min(b.bottom, c)); } o.x = a; o.y = c;
        }
        updateOver();
        mouse('mouseMove', over);
        if (buttonDown && downOn && downOn.$dragSel) downOn.$dragSel();
    },
    down() {
        buttonDown = true; updateOver(); downOn = over;
        // le focus suit le clic, sauf sur le decor
        let f = over; while (f && !(f.$focusable && f.$focusable())) f = f.$parent;
        if (f !== $.stage.$focus) setFocus(f || null, true);
        if (over instanceof SimpleButton) { over.$go(2); $.buttonSound(over, 2); }
        if (over.$pressText) over.$pressText();
        mouse('mouseDown', over);
    },
    up() {
        if (!buttonDown) return;
        buttonDown = false; updateOver();
        const t = over, d = downOn; downOn = null;
        if (t instanceof SimpleButton) { t.$go(1); if (t === d) $.buttonSound(t, 3); }
        mouse('mouseUp', t);
        if (t === d) {
            const now = performance.now(), dbl = lastClick.o === t && now - lastClick.t < 500 && t.doubleClickEnabled;
            lastClick = { o: dbl ? null : t, t: now };
            mouse(dbl ? 'doubleClick' : 'click', t);
            if (t.$clickText) t.$clickText();
        }
    },
    wheel(d) { updateOver(); mouse('mouseWheel', over, { delta: d }); if (over.$wheel) over.$wheel(d); },
    leave() { $.stage.$mx = -1e4; $.stage.$my = -1e4; updateOver(); $.stage.$emit('mouseLeave'); },
    key(type, code, char, loc, e) {
        const t = $.stage.$focus && $.stage.$focus.stage ? $.stage.$focus : $.stage;
        const k = $.n(root.flash$events$KeyboardEvent, type, true, false, char, code, loc, e.ctrlKey, e.altKey, e.shiftKey);
        k.$capture = true; t.dispatchEvent(k);
    },
};

// ---- Une image du jeu

function advance(o) {
    if (o.$advance) o.$advance();
    if (o.$ch) for (const c of o.$ch.slice()) if (c.$parent === o && (c.$ch || c.$states)) advance(c);
    if (o.$states) { const s = o.$cur; if (s && s.$ch) advance(s); }
}
const fire = (type) => { for (const o of [...$.broadcast[type]]) o.$emit(type); };
$.tick = () => {
    advance($.stage);
    for (const r of orphans) { const o = r.deref(); if (!o || o.$parent) { orphans.delete(r); if (o) o.$orph = false; } else if (o !== $.stage) advance(o); }
    fire('enterFrame');
    fire('frameConstructed');
    flushScripts();
    fire('exitFrame');
    if ($.stage.$render) { $.stage.$render = false; fire('render'); }
    if ($.stage.$mx > -1e4) updateOver();
};
$.fire = fire; $.flushScripts = flushScripts;
$.Stage = Stage; $.Sprite = Sprite; $.MovieClip = MovieClip; $.Container = DisplayObjectContainer; $.Interactive = InteractiveObject; $.Bitmap = Bitmap;
})(typeof window === 'undefined' ? globalThis : window);
