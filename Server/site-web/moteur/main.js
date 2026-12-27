/* Demarrage : place le jeu dans la page, relie souris et clavier, lance les images. */
(function (global) {
'use strict';
const $ = global.Bbl, root = $.root, R = $.R;

$.def('flash.ui.Mouse', class Mouse extends $.Obj { static hide() { hidden = true; apply(); } static show() { hidden = false; apply(); } static get cursor() { return 'auto'; } static set cursor(v) {} });
$.def('flash.ui.Keyboard', class Keyboard extends $.Obj {});
Object.assign(root.flash$ui$Keyboard, { BACKSPACE: 8, TAB: 9, ENTER: 13, SHIFT: 16, CONTROL: 17, CAPS_LOCK: 20, ESCAPE: 27, SPACE: 32, PAGE_UP: 33, PAGE_DOWN: 34, END: 35, HOME: 36, LEFT: 37, UP: 38, RIGHT: 39, DOWN: 40, INSERT: 45, DELETE: 46, numLock: false, capsLock: false });
$.def('flash.ui.ContextMenu', class ContextMenu extends $.EventDispatcher { constructor() { super(); this.customItems = []; this.builtInItems = {}; } hideBuiltInItems() {} });
$.def('flash.ui.ContextMenuItem', class ContextMenuItem extends $.EventDispatcher { constructor() { super(); this.caption = ''; } $ctor(c) { this.caption = c; } });

let canvas = null, hidden = false, cursor = 'default';
const apply = () => { if (canvas) canvas.style.cursor = hidden ? 'none' : cursor; };
$.cursor = (c) => { if (c !== cursor) { cursor = c; apply(); } };

// Champ invisible qui recoit la frappe, les accents et le collage a la place du champ dessine
const input = { el: null, field: null };
$.textInput = {
    open(f, mouse) {
        input.field = f;
        const a = document.activeElement;
        // ne pas voler la frappe d'un champ du site
        if (a && a !== input.el && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && !clicking) return;
        this.sync(f); input.el.focus({ preventScroll: true });
    },
    close(f) { if (input.field === f) { input.field = null; input.el.blur(); } },
    sync(f) {
        if (input.field !== f) return; const e = input.el, v = f.text.replace(/\r/g, '\n');
        if (e.value !== v) e.value = v;
        const [a, b] = f.$range(); if (e.selectionStart !== a || e.selectionEnd !== b) e.setSelectionRange(a, b);
        const p = f.localToGlobal($.pt(f.$ox, f.$oy)), w = view(canvas.clientWidth, canvas.clientHeight); e.style.left = p.x * w[0] + w[1] + 'px'; e.style.top = p.y * w[0] + w[2] + 'px';
    },
};
let clicking = false;
// Echelle et position de la scene dans l'element, comme les modes d'affichage de Flash
function view(w, h) {
    const s = $.stage;
    if (s.scaleMode === 'noScale') { const a = s.align || ''; return [1, a.includes('L') ? 0 : (w - s.$w) / 2, a.includes('T') ? 0 : (h - s.$h) / 2]; }
    const k = Math.min(w / s.$w, h / s.$h);
    return [k, (w - s.$w * k) / 2, (h - s.$h * k) / 2];
}

function events(box) {
    const at = (e) => { const r = canvas.getBoundingClientRect(), v = view(r.width, r.height); return [Math.round((e.clientX - r.left - v[1]) / v[0] * 20) / 20, Math.round((e.clientY - r.top - v[2]) / v[0] * 20) / 20]; };
    const I = $.input;
    canvas.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return; I.mods(e); I.move(...at(e));
        try { canvas.setPointerCapture(e.pointerId); } catch (x) { /* evenement simule */ }
        clicking = true; const a = document.activeElement; if (a && a !== input.el && a !== document.body) a.blur();
        I.down(); clicking = false; if (input.field) $.textInput.open(input.field);
    });
    canvas.addEventListener('mousedown', (e) => e.preventDefault());
    canvas.addEventListener('pointermove', (e) => { I.mods(e); I.move(...at(e)); });
    canvas.addEventListener('pointerup', (e) => { if (e.button !== 0) return; I.mods(e); I.move(...at(e)); I.up(); });
    canvas.addEventListener('pointercancel', () => I.up());
    canvas.addEventListener('pointerleave', () => I.leave());
    canvas.addEventListener('wheel', (e) => { e.preventDefault(); I.mods(e); I.wheel(e.deltaY > 0 ? -3 : 3); }, { passive: false });
    const inSite = (e) => { const t = e.target; return t !== input.el && t && t.tagName && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable); };
    const key = (type) => (e) => {
        if (inSite(e) || e.isComposing) return;
        if (e.target !== input.el && /^(Arrow|Space|Page)/.test(e.code) && !e.ctrlKey) e.preventDefault();
        if (e.target === input.el && e.key === 'Enter' && input.field && !input.field.multiline) e.preventDefault();
        I.mods(e);
        I.key(type, e.keyCode, e.key && e.key.length === 1 ? e.key.charCodeAt(0) : e.keyCode < 32 ? e.keyCode : 0, e.location, e);
    };
    window.addEventListener('keydown', key('keyDown'));
    window.addEventListener('keyup', key('keyUp'));
    window.addEventListener('blur', () => $.fire('deactivate'));
    window.addEventListener('focus', () => $.fire('activate'));
    window.addEventListener('pagehide', () => $.saveShared());

    const el = input.el;
    el.addEventListener('input', () => { if (input.field) { input.field.$typed(el.value, el.selectionStart, el.selectionEnd); $.textInput.sync(input.field); } });
    document.addEventListener('selectionchange', () => {
        const f = input.field; if (!f || document.activeElement !== el || el.value.length !== f.length) return;
        const [a, b] = f.$range(); if (a !== el.selectionStart || b !== el.selectionEnd) { f.$sel = [el.selectionStart, el.selectionEnd]; f.$reveal(); f.$inv(); }
    });
    document.addEventListener('copy', (e) => { const f = $.stage.$focus; if (document.activeElement !== el && f && f.selectedText && !String(getSelection())) { e.clipboardData.setData('text/plain', f.selectedText.replace(/\r/g, '\n')); e.preventDefault(); } });
    box;
}

let shown = -1, blink = 0;
function render() {
    requestAnimationFrame(render);
    const s = $.stage, f = s.$focus && s.$focus.$type === 'input' ? Math.floor(performance.now() / 500) : 0;
    if (s.$v === shown && f === blink) return;
    shown = s.$v; blink = f;
    const x = canvas.getContext('2d'), r = canvas.clientWidth ? canvas.width / canvas.clientWidth : 1, v = view(canvas.width / r, canvas.height / r), k = v[0] * r;
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    if ($.bg === null) x.clearRect(0, 0, canvas.width, canvas.height); else { x.fillStyle = $.bg; x.fillRect(0, 0, canvas.width, canvas.height); }
    const t = performance.now();
    try { R.plain(x, s, [k, 0, 0, k, v[1] * r, v[2] * r], $.cid); } catch (e) { if ($.errors++ < 200) console.error(e); }
    $.stats.draw = performance.now() - t; $.stats.frames++;
}
$.stats = { draw: 0, tick: 0, frames: 0, ticks: 0 };

function loop() {
    let due = performance.now();
    const step = () => {
        const t = performance.now(), d = 1000 / Math.max(1, Math.min(120, $.stage.frameRate));
        $.guard($.tick, null, []); $.stats.tick = performance.now() - t; $.stats.ticks++;
        due = Math.max(due + d, performance.now() - d * 2);
        $.setTimeout(step, Math.max(0, due - performance.now()));
    };
    step();
}

/**
 * Lance un fichier converti dans un element de la page.
 * @param {Object} o  element, url, params, width, height, background (null = transparent), base, socket
 */
$.start = async (o) => {
    const box = $.element = o.element;
    $.config.base = o.base || null; $.config.socket = o.socket || null; $.bg = o.background === undefined ? '#fff' : o.background;
    const url = $.resolve(o.url), r = await fetch(url);
    if (!r.ok) throw new Error(`HTTP ${r.status} ${url}`);
    const bytes = new Uint8Array(await r.arrayBuffer());
    const info = $.main = new $.LoaderInfo(); info.url = info.loaderURL = url; info.parameters = { ...o.params }; info.$raw = bytes; info.bytesLoaded = info.bytesTotal = bytes.length;
    const D = $.mainDomain = Object.create(root); info.applicationDomain = root.flash$system$ApplicationDomain.$of(D);
    const s = $.stage = new $.Stage();
    canvas = document.createElement('canvas'); canvas.style.cssText = 'display:block;width:100%;height:100%;touch-action:none;outline:none';
    input.el = document.createElement('textarea'); input.el.setAttribute('aria-hidden', 'true'); input.el.tabIndex = -1; input.el.spellcheck = false; input.el.autocomplete = 'off'; input.el.autocapitalize = 'off';
    input.el.style.cssText = 'position:absolute;left:0;top:0;width:1px;height:1em;opacity:0;border:0;padding:0;resize:none;overflow:hidden;pointer-events:none';
    if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
    box.append(canvas, input.el);
    const swf = await $.openSwf(new TextDecoder().decode(bytes), D, info, url);
    s.$w = swf.meta.w; s.$h = swf.meta.h; s.frameRate = swf.meta.fps; s.$info = info; info.width = s.$w; info.height = s.$h; info.frameRate = s.frameRate;
    const size = () => { const k = Math.min(3, window.devicePixelRatio || 1), w = Math.round((box.clientWidth || s.$w) * k), h = Math.round((box.clientHeight || s.$h) * k); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; shown = -1; } };
    size(); window.addEventListener('resize', size);
    events(box);
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    $.rootOf(swf, s); $.flushScripts();
    $.setTimeout(() => { info.$emit('init'); info.$emit('complete'); }, 0);
    loop(); requestAnimationFrame(render);
    return $;
};
})(typeof window === 'undefined' ? globalThis : window);
