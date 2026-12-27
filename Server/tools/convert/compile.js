/*
 * Traduit le bytecode ActionScript 3 (AVM2) d'un .swf en classes JavaScript.
 *
 * Conventions du code produit (voir site-web/moteur/core.js) :
 *   D        definitions visibles par ce fichier (D.flash$display$MovieClip, D.SkinBase...)
 *   $        fonctions du moteur ; $.n(Classe, ...args) = new
 *   $ctor    constructeur ActionScript ; le constructeur JavaScript ne fait que creer les champs
 *   champ$C  champ prive de C portant le meme nom qu'un champ d'une classe parente ou derivee
 */
const { disasm } = require('./swf.js');

const IDENT = /^[A-Za-z_$][\w$]*$/;
const NATIVE = new Set('Math NaN Infinity undefined parseInt parseFloat isNaN isFinite escape unescape encodeURI encodeURIComponent decodeURI decodeURIComponent JSON Array Date RegExp Object String Number Boolean Function Error TypeError RangeError ReferenceError ArgumentError'.split(' '));
const MATH = { ArgumentError: 'RangeError' };
const JUMPS = {
    iftrue: (a) => a, iffalse: (a) => `!${a}`,
    ifeq: (a, b) => `${a}==${b}`, ifne: (a, b) => `${a}!=${b}`, ifstricteq: (a, b) => `${a}===${b}`, ifstrictne: (a, b) => `${a}!==${b}`,
    iflt: (a, b) => `${a}<${b}`, ifle: (a, b) => `${a}<=${b}`, ifgt: (a, b) => `${a}>${b}`, ifge: (a, b) => `${a}>=${b}`,
    ifnlt: (a, b) => `!(${a}<${b})`, ifnle: (a, b) => `!(${a}<=${b})`, ifngt: (a, b) => `!(${a}>${b})`, ifnge: (a, b) => `!(${a}>=${b})`,
};
const BIN = {
    add: '+', subtract: '-', multiply: '*', divide: '/', modulo: '%', lshift: '<<', rshift: '>>', urshift: '>>>', bitand: '&', bitor: '|', bitxor: '^',
    equals: '==', strictequals: '===', lessthan: '<', lessequals: '<=', greaterthan: '>', greaterequals: '>=',
};
const BINT = { lshift: 'i', rshift: 'i', bitand: 'i', bitor: 'i', bitxor: 'i', urshift: 'u', equals: 'b', strictequals: 'b', lessthan: 'b', lessequals: 'b', greaterthan: 'b', greaterequals: 'b', subtract: 'n', multiply: 'n', divide: 'n', modulo: 'n' };

const str = (s) => JSON.stringify(s).replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
const acc = (n) => (IDENT.test(n) ? '.' + n : `[${str(n)}]`);
const key = (n) => (IDENT.test(n) ? n : `[${str(n)}]`);
const qual = (ns, name) => (ns ? ns.replace(/\./g, '$') + '$' : '') + name;

class Compiler {
    /**
     * @param abc bytecode lu par parseAbc
     * @param methodNames noms de toutes les methodes connues : lues sans etre appelees, elles doivent etre liees a leur objet
     * @param builtin fonction (nomQualifie) => classe du moteur ou undefined
     */
    constructor(abc, methodNames, builtin, warn) {
        this.abc = abc; this.methodNames = methodNames; this.builtin = builtin; this.warn = warn || (() => {});
        this.defs = new Map();
        for (const s of abc.scripts) for (const t of s.traits) if (t.kind === 4) {
            const c = abc.classes[t.cls];
            c.q = qual(t.name.ns[0].name, t.name.name);
            c.dotted = (t.name.ns[0].name ? t.name.ns[0].name + '.' : '') + t.name.name;
            if (this.defs.has(c.q)) c.q += '$' + c.name.ns[0].id;
            this.defs.set(c.q, c);
        }
        for (const c of abc.classes) {
            if (!c.q) throw new Error('classe sans definition ' + c.name.name);
            c.superMn = abc.mn[c.super];
        }
        for (const c of abc.classes) {
            const q = c.super ? this.global(c.superMn) || (this.native(c.superMn) ? c.superMn.name : null) : null;
            c.superQ = q; c.base = this.defs.get(q);
            c.inst = new Map(c.traits.map((t) => [t.name.name, t]));
            c.stat = new Map(c.ctraits.map((t) => [t.name.name, t]));
        }
        // champs prives homonymes
        for (const c of abc.classes) for (let p = c.base; p; p = p.base) for (const t of c.traits) {
            const u = p.inst.get(t.name.name);
            if (!u) continue;
            for (const [x, k] of [[t, c], [u, p]]) if (x.name.ns[0].kind === 5) x.js = x.name.name + '$' + k.q;
        }
        this.used = new Set();
    }

    // Nom qualifie d'une definition globale, ou null
    global(mn) {
        if (!mn || !mn.ns) return null;
        for (const n of mn.ns) {
            const q = qual(n.name, mn.name);
            if (this.defs.has(q)) return q;
        }
        for (const n of mn.ns) {
            const q = qual(n.name, mn.name);
            if (!NATIVE.has(q) && this.builtin(q)) return q;
        }
        return null;
    }

    native(mn) { return mn.ns && mn.ns.some((n) => n.name === '') && NATIVE.has(mn.name); }

    ref(q) { this.used.add(q); return 'D' + acc(q); }

    typeName(i) {
        const m = this.abc.mn[i];
        if (!i) return '*';
        return m.generic ? 'Vector' : m.name;
    }

    coerce(type, e) {
        const t = typeof e === 'string' ? { e, t: '' } : e;
        switch (type) {
            case 'int': return t.t === 'i' ? t.e : `(${t.e}|0)`;
            case 'uint': return t.t === 'u' ? t.e : `(${t.e}>>>0)`;
            case 'Number': return 'iun'.includes(t.t || '-') ? t.e : `(+${t.e})`;
            case 'Boolean': return t.t === 'b' ? t.e : `(!!${t.e})`;
            case 'String': return t.t === 's' ? t.e : `$.s(${t.e})`;
        }
        return t.e;
    }

    literal(v, type) {
        if (v && typeof v === 'object') return str(v.ns.name);
        if (typeof v === 'string') return str(v);
        if (Object.is(v, -0)) return '-0';
        return String(v);
    }

    slotDefault(t) {
        if (t.hasValue) return this.literal(t.value);
        switch (this.typeName(t.type)) {
            case '*': return 'undefined';
            case 'int': case 'uint': return '0';
            case 'Number': return 'NaN';
            case 'Boolean': return 'false';
        }
        return 'null';
    }

    // Trait d'instance dans une classe et ses parentes ; true pour un membre d'une classe du moteur
    findInst(c, mn) {
        for (let p = c; p; p = p.base) {
            const t = p.inst.get(mn.name);
            if (t && (t.name.ns[0].kind !== 5 || !mn.ns || mn.ns.includes(t.name.ns[0]))) return t;
            if (!p.base && p.superQ) {
                const b = this.builtin(p.superQ);
                if (!b) return null;
                if (!Object.hasOwn(b, '$probe')) b.$probe = new b();
                return mn.name in b.$probe && !(mn.name in Object.prototype) ? true : null;
            }
        }
        return null;
    }

    compile() {
        return this.abc.classes.map((c) => this.classCode(c)).join('\n');
    }

    classCode(c) {
        const iface = !!(c.flags & 4);
        const out = [];
        const scopes = [{ k: 'glob' }];
        const chain = [];
        for (let p = c; p; p = p.base) chain.unshift(p);
        chain.forEach((p) => scopes.push({ k: 'cls', c: p }));
        const ctx = { c, scopes };
        const slots = [], typed = [];
        const member = (t, st) => {
            const n = t.js || t.name.name;
            const pre = st ? 'static ' : '';
            const kind = { 1: '', 2: 'get ', 3: 'set ' }[t.kind];
            if (kind !== undefined) {
                const m = this.abc.methods[t.method];
                if (!m.body) return;
                if (n === 'constructor' || (st && n === 'prototype')) this.warn('nom reserve ' + c.q + '.' + n);
                out.push(`${pre}${kind}${key(n)}${this.fn(m, { ...ctx, st })}`);
            } else if (t.kind === 0 || t.kind === 6) {
                const T = this.typeName(t.type), d = this.slotDefault(t);
                if (['int', 'uint', 'Number', 'Boolean', 'String'].includes(T) && !(st && t.kind === 6)) {
                    const f = '$_' + n;
                    typed.push(`${pre}get ${key(n)}(){return this${acc(f)}}${pre}set ${key(n)}(v){this${acc(f)}=${this.coerce(T, 'v')}}`);
                    if (st) out.push(`static ${key(f)}=${d}`); else slots.push(`this${acc(f)}=${d}`);
                } else if (st) out.push(`static ${key(n)}=${d}`);
                else slots.push(`this${acc(n)}=${d}`);
            } else this.warn('trait ' + t.kind);
        };
        if (!iface) {
            c.traits.forEach((t) => member(t, false));
            const init = this.abc.methods[c.init];
            out.push('$ctor' + this.fn(init, ctx));
        }
        c.ctraits.forEach((t) => member(t, true));
        const cinit = this.abc.methods[c.cinit];
        let ci = '0';
        if (cinit.body && cinit.body.code.length > 3) ci = `function${this.fn(cinit, { ...ctx, st: true, cinit: true })}`;
        const sup = iface || !c.superQ || c.superQ === 'Object' ? '0' : `()=>${this.superRef(c)}`;
        const ifs = c.interfaces.map((i) => str(this.global(this.abc.mn[i]) || this.abc.mn[i].name));
        const name = IDENT.test(c.q) ? c.q : 'K';
        const ctor = slots.length ? `constructor(){super();${slots.join(';')}}\n` : '';
        const semi = out.map((x) => (/^static [^(]*=/.test(x) ? x + ';' : x));
        return `$.cls(D,${str(c.q)},${str(c.dotted)},${sup},[${ifs}],S=>class ${name} extends S{\n${ctor}${typed.concat(semi).join('\n')}\n},${ci});`;
    }

    superRef(c) {
        if (NATIVE.has(c.superQ)) return `$.base${c.superQ}`;
        return this.ref(c.superQ);
    }

    fn(m, ctx) {
        try {
            // une valeur connue d'un cote d'une condition et pas de l'autre : tout passe alors par des variables
            try { return new Func(this, m, ctx).compile(); } catch (e) { if (!/^valeurs/.test(e.message)) throw e; const f = new Func(this, m, ctx); f.plain = true; return f.compile(); }
        } catch (e) { e.message = `${ctx.c && ctx.c.q}#${m.name || m.id}: ${e.message}`; throw e; }
    }
}

let labels = 0;

class Func {
    constructor(comp, m, ctx) {
        this.C = comp; this.abc = comp.abc; this.m = m; this.ctx = ctx; this.b = m.body;
        this.vars = new Set(); this.nt = 0; this.localMeta = {}; this.self = 'this';
    }

    tmp() { const t = 't' + this.nt++; this.vars.add(t); return t; }
    reg(i) { if (i >= this.nparams + 1) this.vars.add('r' + i); return 'r' + i; }

    compile() {
        const { m, b } = this;
        const n = m.params.length;
        const rest = m.flags & 4, args = m.flags & 1;
        this.nparams = n + (rest ? 1 : 0);
        const ins = disasm(b.code);
        const nested = ins.some((i) => i.op === 'newfunction');
        const set0 = ins.some((i) => i.op === 'setlocal0' || (['setlocal', 'kill'].includes(i.op) && i.a[0] === 0));
        if (set0) { this.self = 'r0'; } else if (nested) this.self = 'me';
        if (this.ctx.st && !set0) this.selfCls = true;
        const blocks = this.split(ins);
        this.translate(blocks);
        const body = b.ex.length ? this.machine(blocks) : this.structure(blocks);
        const firstOpt = n - m.opt.length;
        const ps = [];
        for (let i = 0; i < n; i++) ps.push(`r${i + 1}` + (i >= firstOpt ? '=' + this.C.literal(m.opt[i - firstOpt]) : ''));
        if (rest) ps.push(`...r${n + 1}`);
        let pre = '';
        if (set0) pre += 'let r0=this;'; else if (nested) pre += 'const me=this;';
        if (args) { this.vars.delete('r' + (n + 1)); pre += `let r${n + 1}=Array.from(arguments);`; }
        if (this.vars.size) pre += 'let ' + [...this.vars].join(',') + ';';
        for (let i = 0; i < n; i++) {
            const T = this.C.typeName(m.params[i]);
            const c = this.C.coerce(T, `r${i + 1}`);
            if (c !== `r${i + 1}`) pre += `r${i + 1}=${c};`;
        }
        if (this.act) pre += `const act={${this.b.traits.map((t) => `$${t.slot}:${this.C.slotDefault(t)}`).join(',')}};`;
        return `(${ps.join(',')}){${pre}\n${body}}`;
    }

    split(ins) {
        const lead = new Set([0]);
        const at = new Map(ins.map((i, k) => [i.at, k]));
        ins.forEach((i) => {
            if (i.op === 'jump' || JUMPS[i.op]) { lead.add(i.a[0]); lead.add(i.next); }
            else if (i.op === 'lookupswitch') { lead.add(i.a[0]); i.a[1].forEach((x) => lead.add(x)); lead.add(i.next); }
            else if (['returnvoid', 'returnvalue', 'throw'].includes(i.op)) lead.add(i.next);
        });
        this.b.ex.forEach((e) => { lead.add(e.from); lead.add(e.to); lead.add(e.target); });
        const starts = [...lead].filter((x) => at.has(x)).sort((a, b) => a - b);
        const blocks = new Map();
        starts.forEach((s, k) => {
            const end = k + 1 < starts.length ? at.get(starts[k + 1]) : ins.length;
            const list = ins.slice(at.get(s), end);
            const last = list[list.length - 1];
            let succ;
            if (last.op === 'jump') succ = [last.a[0]];
            else if (JUMPS[last.op]) succ = [last.a[0], last.next];
            else if (last.op === 'lookupswitch') succ = [last.a[0], ...last.a[1]];
            else if (['returnvoid', 'returnvalue', 'throw'].includes(last.op)) succ = [];
            else succ = at.has(last.next) ? [last.next] : [];
            blocks.set(s, { id: s, list, succ: succ.filter((x) => at.has(x)) });
        });
        return blocks;
    }

    // ---- Traduction de chaque bloc

    translate(blocks) {
        this.entry = new Map([[0, { stack: [], scopes: [] }]]);
        for (const e of this.b.ex) this.entry.set(e.target, { stack: [{ e: 'ex', p: 0 }], scopes: [] });
        const order = [], seen = new Set();
        const visit = (id) => {
            const stack = [[id, 0]]; seen.add(id);
            while (stack.length) {
                const top = stack[stack.length - 1], b = blocks.get(top[0]);
                // le bloc suivant est visite en dernier, donc place en premier dans l'ordre
                if (top[1] < b.succ.length) { const s = b.succ[top[1]++]; if (!seen.has(s)) { seen.add(s); stack.push([s, 0]); } }
                else { order.push(top[0]); stack.pop(); }
            }
        };
        this.b.ex.slice().reverse().forEach((e) => { if (!seen.has(e.target)) visit(e.target); });
        if (!seen.has(0)) visit(0);
        order.reverse();
        this.order = order;
        for (const id of order) this.block(blocks.get(id));
    }

    push(e, p = 2, t = '', m) { this.st.push({ e, p, t, m }); }
    pop() { if (!this.st.length) throw new Error('pile vide a ' + this.at); return this.st.pop(); }
    popn(n) { const a = []; while (n--) a.unshift(this.pop()); return a; }
    flushEntry(x) { const t = this.tmp(); this.out.push(`${t}=${x.e};`); x.e = t; x.p = 0; }
    // Evalue ce qui attend sur la pile avant une instruction qui a des effets
    stmt(s, setsVar) {
        for (const x of this.st) {
            if (x.p === 2 || (setsVar && x.p === 1 && new RegExp(`\\b${setsVar}\\b`).test(x.e))) this.flushEntry(x);
        }
        this.out.push(s);
    }
    // Les operandes d'une valeur calculee gardent leur ordre tant qu'aucun effet ne s'intercale
    val(e, parts, t, impure) { this.push(e, impure ? 2 : Math.max(0, ...parts.map((x) => x.p)), t); }

    selfEntry() {
        if (this.selfCls) return { e: this.clsRef(this.ctx.c), p: 0, m: { k: 'cls', c: this.ctx.c } };
        return { e: this.self, p: 0, m: this.ctx.fnScope ? undefined : { k: 'this' } };
    }
    clsRef(c) { return c === this.ctx.c && this.ctx.cinit ? 'this' : this.C.ref(c.q); }

    // Recherche d'un nom dans la chaine de portee
    find(mn) {
        const scopes = this.ctx.scopes.concat(this.sc);
        const withs = [];
        for (let i = scopes.length - 1; i >= 0; i--) {
            const s = scopes[i];
            if (s.k === 'act') { if (this.actTrait(s, mn)) return { e: s.e, p: 0, m: s }; }
            else if (s.k === 'catch') { if (s.name === mn.name) return { e: s.e, p: 0, m: s }; }
            else if (s.k === 'with') withs.push(s.e);
            else if (s.k === 'this') { if (this.C.findInst(this.ctx.c, mn)) return this.wrapWith(withs, mn, { e: s.e, p: 0, m: { k: 'this' } }); }
            else if (s.k === 'cls') { if (s.c.stat.has(mn.name)) return this.wrapWith(withs, mn, { e: this.clsRef(s.c), p: 0, m: { k: 'cls', c: s.c } }); }
        }
        const q = this.C.global(mn);
        if (q) return this.wrapWith(withs, mn, { e: 'D', p: 0, m: { k: 'glob', q } });
        if (this.C.native(mn)) return this.wrapWith(withs, mn, { e: 'D', p: 0, m: { k: 'glob', native: mn.name } });
        if (mn.name === 'Vector' || mn.name === 'Class') return { e: 'D', p: 0, m: { k: 'glob', q: mn.name } };
        const self = scopes.find((s) => s.k === 'this');
        this.C.warn(`nom inconnu ${mn.name} (${this.ctx.c.q})`);
        return self && !withs.length ? { e: self.e, p: 0 } : { e: `$.find(${str(mn.name)},[${withs}],${self ? self.e : 'D'})`, p: 2 };
    }
    wrapWith(withs, mn, r) {
        if (!withs.length) return r;
        const g = r.m.k === 'glob';
        if (g) return r;
        return { e: `$.find(${str(mn.name)},[${withs}],${r.e})`, p: 2 };
    }
    actTrait(s, mn) { return s.traits.find((t) => t.name.name === mn.name); }

    // Acces statique : renvoie l'expression obj.nom
    prop(o, mn) {
        const m = o.m;
        if (m) {
            if (m.k === 'glob') {
                if (m.native) return MATH[m.native] || m.native;
                const q = m.q || this.C.global(mn) || mn.name;
                return this.C.ref(q);
            }
            if (m.k === 'act') { const t = this.actTrait(m, mn); if (t) return `${o.e}.$${t.slot}`; }
            if (m.k === 'catch') return `${o.e}.$1`;
            if (m.k === 'this') { const t = this.C.findInst(this.ctx.c, mn); if (t && t.js) return o.e + acc(t.js); }
        } else if (mn.ns && this.ctx.c) {
            // un autre objet de la meme classe, avec un champ prive seul
            const t = this.ctx.c.inst.get(mn.name);
            if (t && t.js && mn.ns.length === 1 && mn.ns[0] === t.name.ns[0]) return o.e + acc(t.js);
        }
        if (mn.k === 0x0d || mn.k === 0x0e) return `${o.e}[${str('@' + mn.name)}]`;
        return o.e + acc(mn.name);
    }

    getProp(o, mn) {
        const m = o.m;
        if (m && m.k === 'glob') {
            const e = this.prop(o, mn);
            return { e, p: 0, m: m.native ? { k: 'native', name: m.native } : { k: 'clsval', q: m.q } };
        }
        const e = this.prop(o, mn);
        if (this.C.methodNames.has(mn.name) && !(m && (m.k === 'act' || m.k === 'catch'))) {
            let t = m && m.k === 'this' ? this.C.findInst(this.ctx.c, mn) : null;
            if (t && t !== true && t.kind !== 1) return { e, p: 2 };
            return { e: `$.m(${o.e},${str((t && t.js) || mn.name)})`, p: 2 };
        }
        let ty = '';
        if (m && m.k === 'this') {
            const t = this.C.findInst(this.ctx.c, mn);
            if (t && t !== true && (t.kind === 0 || t.kind === 6)) ty = { int: 'i', uint: 'u', Number: 'n', Boolean: 'b' }[this.C.typeName(t.type)] || '';
        }
        return { e, p: 2, t: ty };
    }

    mnArgs(i) {
        const mn = this.abc.mn[i];
        const rt = mn.rtname ? this.pop() : null;
        if (mn.rtns) this.pop();
        return [mn, rt];
    }

    callProp(i, n) {
        const args = this.popn(n);
        const [mn, rt] = this.mnArgs(i);
        const o = this.pop();
        const a = args.map((x) => x.e).join(',');
        if (rt) return { e: `$.c(${[o.e, rt.e, a].filter(Boolean).join(',')})`, p: 2 };
        if (o.m && o.m.k === 'glob') {
            const x = args[0];
            if (o.m.native) switch (o.m.native) {
                case 'Number': if (x) return { e: `Number(${x.e})`, p: x.p, t: 'n' }; break;
                case 'String': return { e: `$.str(${a})`, p: x ? x.p : 0, t: 's' };
                case 'Boolean': return { e: `(!!${x.e})`, p: x.p, t: 'b' };
                case 'Object': if (x) return x; return { e: '{}', p: 2 };
                case 'Array': return { e: `$.arr(${a})`, p: 2 };
                case 'Error': case 'RegExp': case 'Function': case 'Date': return { e: `${o.m.native}(${a})`, p: 2 };
            }
            else if (o.m.q === 'int') return { e: `(${x.e}|0)`, p: x.p, t: 'i' };
            else if (o.m.q === 'uint') return { e: `(${x.e}>>>0)`, p: x.p, t: 'u' };
            else if (this.isClass(o.m.q)) return { e: `$.cast(${x.e},${this.prop(o, mn)})`, p: 2 };
        }
        return { e: `${this.prop(o, mn)}(${a})`, p: 2 };
    }
    isClass(q) { const b = this.C.defs.get(q) || this.C.builtin(q); return b && (this.C.defs.has(q) || typeof b === 'function' && !b.$fn); }

    construct(cl, args) {
        const a = args.map((x) => x.e);
        if (cl.m && cl.m.k === 'native') {
            if (cl.m.name === 'Object') return '{}';
            if (cl.m.name === 'Array' && a.length === 1) return `$.arr1(${a[0]})`;
            if (cl.m.name === 'Array') return `[${a}]`;
            return `new ${cl.e}(${a})`;
        }
        return `$.n(${[cl.e, ...a].join(',')})`;
    }

    setProp(i) {
        const v = this.pop();
        const [mn, rt] = this.mnArgs(i);
        const o = this.pop();
        if (rt) this.stmt(`$.p(${o.e},${rt.e},${v.e});`);
        else {
            let e = v.e;
            if (o.m && o.m.k === 'act') { const t = this.actTrait(o.m, mn); if (t) e = this.C.coerce(this.C.typeName(t.type), v); }
            this.stmt(`${this.prop(o, mn)}=${e};`);
        }
    }

    block(b) {
        const en = this.entry.get(b.id);
        if (!en) throw new Error('bloc sans entree');
        this.st = en.stack.map((x) => ({ ...x })); this.sc = en.scopes.slice(); this.out = [];
        b.cond = null;
        for (const ins of b.list) { this.at = ins.at; this.ins(ins, b); }
        // valeurs laissees sur la pile pour le bloc suivant
        if (b.succ.length) {
            if (b.condEntry && this.st.length) this.flushEntry(b.condEntry);
            this.st.forEach((x, i) => { if (x.p === 2) this.flushEntry(x); });
            this.st.forEach((x, i) => {
                const s = 's' + i;
                if (x.e === s || (x.m && (this.plain ? ['glob', 'act', 'catch'] : ['glob', 'act', 'this', 'cls', 'catch']).includes(x.m.k) && x.p === 0) || x.e === 'ex') return;
                for (let j = i + 1; j < this.st.length; j++) if (new RegExp(`\\b${s}\\b`).test(this.st[j].e)) this.flushEntry(this.st[j]);
                this.vars.add(s);
                this.out.push(`${s}=${x.e};`); x.e = s; x.p = 1; x.m = undefined;
            });
        }
        if (b.condEntry) b.cond = b.condEntry.e;
        for (const s of b.succ) {
            const have = this.entry.get(s);
            if (!have) this.entry.set(s, { stack: this.st.map((x) => ({ e: x.e, p: x.p, m: x.m, t: '' })), scopes: this.sc.slice() });
            else if (have.stack.length !== this.st.length) throw new Error(`pile ${have.stack.length}/${this.st.length} a ${s}`);
            else this.st.forEach((x, i) => { if (have.stack[i].e !== x.e) throw new Error(`valeurs ${have.stack[i].e}/${x.e} a ${s}`); });
        }
        b.code = this.out;
    }

    setLocal(i) {
        const v = this.pop();
        const r = i === 0 ? 'r0' : this.reg(i);
        if (v.m && (v.m.k === 'act' || v.m.k === 'catch')) this.localMeta[i] = { e: v.e, p: 0, m: v.m };
        else if (v.e !== r) { delete this.localMeta[i]; this.stmt(`${r}=${v.e};`, r); }
    }
    getLocal(i) {
        if (i === 0) { this.st.push(this.self === 'r0' ? { e: 'r0', p: 1, m: { k: 'this' } } : this.selfEntry()); return; }
        if (this.localMeta[i]) { this.st.push({ ...this.localMeta[i] }); return; }
        this.push(this.reg(i), 1);
    }

    slotAccess(o, i) {
        if (o.m && (o.m.k === 'act' || o.m.k === 'catch')) return `${o.e}.$${i}`;
        throw new Error('slot ' + i + ' sur ' + o.e);
    }

    ins({ op, a }, b) {
        const C = this.C, abc = this.abc;
        const J = JUMPS[op];
        if (J) {
            const p = this.popn(J.length);
            const e = J.length === 1 ? { e: J(p[0].e), p: p[0].p } : { e: J(p[0].e, p[1].e), p: Math.max(p[0].p, p[1].p) };
            b.condEntry = e;
            return;
        }
        if (BIN[op]) {
            const [x, y] = this.popn(2);
            const T = BINT[op];
            const xy = op === 'add' ? ('iun'.includes(x.t || '-') && 'iun'.includes(y.t || '-') ? 'n' : x.t === 's' || y.t === 's' ? 's' : '') : T;
            this.val(`(${x.e}${BIN[op]}${y.e[0] === '-' || y.e[0] === '+' ? ' ' : ''}${y.e})`, [x, y], xy);
            return;
        }
        let x, y, z, mn, rt;
        switch (op) {
            case 'nop': case 'label': case 'debug': case 'debugline': case 'debugfile': case 'dxns': case 'jump': return;
            case 'throw': x = this.pop(); this.stmt(`throw ${x.e};`); return;
            case 'returnvoid': this.out.push('return;'); return;
            case 'returnvalue': x = this.pop(); this.stmt(`return ${C.coerce(C.typeName(this.m.ret), x)};`); return;
            case 'kill': if (!this.localMeta[a[0]] && a[0]) this.stmt(`${this.reg(a[0])}=undefined;`, 'r' + a[0]); return;
            case 'lookupswitch': x = this.pop(); b.condEntry = x; b.sw = a; return;
            case 'pushwith': x = this.pop(); if (x.p) this.flushEntry(x); this.sc.push({ k: 'with', e: x.e }); return;
            case 'pushscope':
                x = this.pop();
                if (x.m && ['act', 'catch', 'this', 'cls'].includes(x.m.k)) this.sc.push(x.m.k === 'this' ? { k: 'this', e: x.e } : { ...x.m, e: x.e });
                else if (this.ctx.fnScope && x.e === this.self) this.sc.push({ k: 'none' });
                else { if (x.p) this.flushEntry(x); this.sc.push({ k: 'with', e: x.e }); }
                return;
            case 'popscope': this.sc.pop(); return;
            case 'getscopeobject': {
                const s = this.sc[a[0]];
                if (!s) throw new Error('portee ' + a[0]);
                this.st.push({ e: s.e || 'D', p: 0, m: s.k === 'with' || s.k === 'none' ? undefined : s });
                return;
            }
            case 'getglobalscope': this.st.push({ e: 'D', p: 0, m: { k: 'glob' } }); return;
            case 'nextname': case 'nextvalue': y = this.pop(); x = this.pop(); this.push(`$.${op}(${x.e},${y.e})`); return;
            case 'hasnext2': x = this.reg(a[1]);
                this.stmt(`${x}=$.next(${this.reg(a[0])},${x});`, x);
                this.push(`(${x}!==0)`, 1, 'b');
                return;
            case 'pushnull': this.push('null', 0); return;
            case 'pushundefined': this.push('undefined', 0); return;
            case 'pushtrue': this.push('true', 0, 'b'); return;
            case 'pushfalse': this.push('false', 0, 'b'); return;
            case 'pushnan': this.push('NaN', 0, 'n'); return;
            case 'pushbyte': this.push(String(a[0]), 0, 'i'); return;
            case 'pushshort': this.push(String(a[0] << 16 >> 16), 0, 'i'); return;
            case 'pushint': this.push(String(abc.ints[a[0]]), 0, 'i'); return;
            case 'pushuint': this.push(String(abc.uints[a[0]]), 0, 'u'); return;
            case 'pushdouble': this.push(C.literal(abc.doubles[a[0]]), 0, 'n'); return;
            case 'pushstring': this.push(str(abc.strings[a[0]].replace(/\.swf(?=$|\?)/, '.js')), 0, 's'); return;
            case 'pushnamespace': this.push(str(abc.ns[a[0]].name), 0); return;
            case 'pop': x = this.pop(); if (x.p === 2) this.stmt(`${/^[{(]/.test(x.e) ? ';' : ''}${x.e};`); return;
            case 'dup':
                x = this.st[this.st.length - 1];
                if (x.p === 2 || (x.p === 1 && !/^\w+$/.test(x.e))) { this.stmtFlushBelow(x); }
                this.st.push({ ...x });
                return;
            case 'swap': y = this.pop(); x = this.pop();
                if (x.p === 2 || y.p === 2) { this.st.forEach((q) => { if (q.p === 2) this.flushEntry(q); }); if (x.p === 2) this.flushEntry(x); if (y.p === 2) this.flushEntry(y); }
                this.st.push(y, x);
                return;
            case 'newfunction': {
                const f = C.fn(abc.methods[a[0]], { c: this.ctx.c, scopes: this.ctx.scopes.concat(this.sc), fnScope: true });
                this.push(`(function${f})`);
                return;
            }
            case 'call': { const g = this.popn(a[0]); const recv = this.pop(); const f = this.pop();
                this.push(`${/^[\w.$]+$/.test(f.e) ? f.e : `(0,${f.e})`}.call(${[recv.m && recv.m.k === 'glob' ? 'null' : recv.e, ...g.map((q) => q.e)].join(',')})`); return; }
            case 'construct': { const g = this.popn(a[0]); const f = this.pop(); this.push(this.construct(f, g)); return; }
            case 'callsuper': case 'callsupervoid': {
                const g = this.popn(a[1]); [mn] = this.mnArgs(a[0]); this.pop();
                const e = `super${acc(mn.name)}(${g.map((q) => q.e)})`;
                if (op === 'callsuper') this.push(e); else this.stmt(e + ';');
                return;
            }
            case 'getsuper': [mn] = this.mnArgs(a[0]); this.pop(); this.push(`super${acc(mn.name)}`); return;
            case 'setsuper': x = this.pop(); [mn] = this.mnArgs(a[0]); this.pop(); this.stmt(`super${acc(mn.name)}=${x.e};`); return;
            case 'constructsuper': { const g = this.popn(a[0]); this.pop(); this.stmt(`super.$ctor(${g.map((q) => q.e)});`); return; }
            case 'callproperty': case 'callproplex': this.st.push(this.callProp(a[0], a[1])); return;
            case 'callpropvoid': x = this.callProp(a[0], a[1]); this.stmt(x.e + ';'); return;
            case 'constructprop': { const g = this.popn(a[1]); [mn, rt] = this.mnArgs(a[0]); const o = this.pop();
                this.push(rt ? `$.n(${[`$.g(${o.e},${rt.e})`, ...g.map((q) => q.e)]})` : this.construct(this.getProp(o, mn), g)); return; }
            case 'applytype': { const g = this.popn(a[0]); this.pop(); const T = g[0]; this.push(`$.vec(${T.e})`, 2); return; }
            case 'newobject': { const g = this.popn(a[0] * 2); const s = [];
                for (let i = 0; i < g.length; i += 2) s.push(`${/^["\d]/.test(g[i].e) ? g[i].e : `[${g[i].e}]`}:${g[i + 1].e}`);
                this.push(`{${s}}`.replace(/^\{/, '({').replace(/\}$/, '})')); return; }
            case 'newarray': this.push(`[${this.popn(a[0]).map((q) => q.e)}]`); return;
            case 'newactivation': this.act = true; this.st.push({ e: 'act', p: 0, m: { k: 'act', e: 'act', traits: this.b.traits } }); return;
            case 'newcatch': { const t = 'c' + a[0]; this.vars.add(t); const ex = this.b.ex[a[0]]; this.stmt(`${t}={};`);
                this.st.push({ e: t, p: 0, m: { k: 'catch', e: t, name: abc.mn[ex.name].name } }); return; }
            case 'getdescendants': [mn, rt] = this.mnArgs(a[0]); x = this.pop(); this.push(`${x.e}.descendants(${rt ? rt.e : str(mn.name)})`); return;
            case 'findpropstrict': case 'findproperty': [mn, rt] = this.mnArgs(a[0]);
                if (rt) { const s = this.sc.find((q) => q.k === 'this'); this.st.push(s ? { e: s.e, p: 0, m: { k: 'this' } } : { e: 'D', p: 0 }); } else this.st.push(this.find(mn));
                return;
            case 'getlex': mn = abc.mn[a[0]]; this.st.push(this.getProp(this.find(mn), mn)); return;
            case 'getproperty': [mn, rt] = this.mnArgs(a[0]); x = this.pop();
                if (rt) this.push(`$.g(${x.e},${rt.e})`); else this.st.push(this.getProp(x, mn));
                return;
            case 'setproperty': case 'initproperty': this.setProp(a[0]); return;
            case 'deleteproperty': [mn, rt] = this.mnArgs(a[0]); x = this.pop(); this.push(`$.del(${x.e},${rt ? rt.e : str(mn.name)})`, 2, 'b'); return;
            case 'getlocal': this.getLocal(a[0]); return;
            case 'getlocal0': case 'getlocal1': case 'getlocal2': case 'getlocal3': this.getLocal(+op[8]); return;
            case 'setlocal': this.setLocal(a[0]); return;
            case 'setlocal0': case 'setlocal1': case 'setlocal2': case 'setlocal3': this.setLocal(+op[8]); return;
            case 'getslot': x = this.pop(); this.push(this.slotAccess(x, a[0])); return;
            case 'setslot': y = this.pop(); x = this.pop(); {
                const t = x.m && x.m.k === 'act' && x.m.traits.find((q) => q.slot === a[0]);
                this.stmt(`${this.slotAccess(x, a[0])}=${t ? C.coerce(C.typeName(t.type), y) : y.e};`); } return;
            case 'convert_i': x = this.pop(); this.val(C.coerce('int', x), [x], 'i'); return;
            case 'convert_u': x = this.pop(); this.val(C.coerce('uint', x), [x], 'u'); return;
            case 'convert_d': x = this.pop(); this.val(C.coerce('Number', x), [x], 'iu'.includes(x.t || '-') ? x.t : 'n'); return;
            case 'convert_b': x = this.pop(); this.val(C.coerce('Boolean', x), [x], 'b'); return;
            case 'convert_s': x = this.pop(); this.val(x.t === 's' ? x.e : `$.str(${x.e})`, [x], 's'); return;
            case 'coerce_s': x = this.pop(); this.val(C.coerce('String', x), [x], 's'); return;
            case 'coerce_a': case 'convert_o': case 'checkfilter': return;
            case 'coerce': {
                const T = C.typeName(a[0]);
                if (['int', 'uint', 'Number', 'Boolean', 'String'].includes(T)) { x = this.pop(); this.val(C.coerce(T, x), [x], ''); }
                return;
            }
            case 'astypelate': y = this.pop(); x = this.pop(); this.push(`$.as(${x.e},${y.e})`); return;
            case 'istypelate': y = this.pop(); x = this.pop(); this.push(`$.is(${x.e},${y.e})`, 2, 'b'); return;
            case 'instanceof': y = this.pop(); x = this.pop(); this.push(`$.is(${x.e},${y.e})`, 2, 'b'); return;
            case 'in': y = this.pop(); x = this.pop(); this.push(`$.has(${x.e},${y.e})`, 2, 'b'); return;
            case 'typeof': x = this.pop(); this.val(`$.type(${x.e})`, [x], 's'); return;
            case 'not': x = this.pop(); this.val(`(!${x.e})`, [x], 'b'); return;
            case 'negate': x = this.pop(); this.val(`(-${x.e[0] === '-' ? ' ' : ''}${x.e})`, [x], 'n'); return;
            case 'bitnot': x = this.pop(); this.val(`(~${x.e})`, [x], 'i'); return;
            case 'increment': x = this.pop(); this.val('iun'.includes(x.t || '-') ? `(${x.e}+1)` : `(+${x.e}+1)`, [x], 'n'); return;
            case 'decrement': x = this.pop(); this.val(`(${x.e}-1)`, [x], 'n'); return;
            case 'increment_i': x = this.pop(); this.val(`(${x.e}+1|0)`, [x], 'i'); return;
            case 'decrement_i': x = this.pop(); this.val(`(${x.e}-1|0)`, [x], 'i'); return;
            case 'inclocal_i': case 'inclocal': x = this.reg(a[0]); this.stmt(op === 'inclocal' ? `${x}=+${x}+1;` : `${x}=${x}+1|0;`, x); return;
            case 'declocal_i': case 'declocal': x = this.reg(a[0]); this.stmt(op === 'declocal' ? `${x}=${x}-1;` : `${x}=${x}-1|0;`, x); return;
        }
        throw new Error('instruction ' + op);
    }

    // dup d'une valeur a calculer : tout ce qui est en dessous passe avant
    stmtFlushBelow() { for (const q of this.st) if (q.p === 2 || q === this.st[this.st.length - 1]) this.flushEntry(q); }

    // ---- Reconstruction des boucles et des conditions (Ramsey, « Beyond Relooper »)

    structure(blocks) {
        const order = this.order, num = new Map(order.map((id, i) => [id, i]));
        const preds = new Map(order.map((id) => [id, []]));
        for (const id of order) for (const s of new Set(blocks.get(id).succ)) preds.get(s).push(id);
        const idom = new Map([[0, 0]]);
        for (let changed = true; changed;) {
            changed = false;
            for (const id of order.slice(1)) {
                let d;
                for (const p of preds.get(id)) {
                    if (!idom.has(p)) continue;
                    if (d === undefined) { d = p; continue; }
                    let x = p, y = d;
                    while (x !== y) { while (num.get(x) > num.get(y)) x = idom.get(x); while (num.get(y) > num.get(x)) y = idom.get(y); }
                    d = x;
                }
                if (idom.get(id) !== d) { idom.set(id, d); changed = true; }
            }
        }
        const dominates = (a, b) => { for (;;) { if (a === b) return true; if (b === 0) return false; b = idom.get(b); } };
        const back = (from, to) => num.get(to) <= num.get(from);
        const loops = new Set(), merges = new Set();
        for (const id of order) {
            let fwd = 0;
            for (const p of preds.get(id)) {
                if (back(p, id)) { if (!dominates(id, p)) return this.machine(blocks); loops.add(id); } else fwd++;
            }
            // deux branches d'un meme bloc vers la meme cible comptent double
            if (fwd > 1 || preds.get(id).some((p) => !back(p, id) && blocks.get(p).succ.filter((s) => s === id).length > 1)) merges.add(id);
        }
        const kids = new Map(order.map((id) => [id, []]));
        for (const id of order.slice(1)) if (merges.has(id)) kids.get(idom.get(id)).push(id);
        const branch = (from, to) => {
            if (back(from, to)) return `continue l${to};`;
            if (merges.has(to)) return `break b${to};`;
            return tree(to);
        };
        const tree = (id) => {
            const parts = [];
            const ys = kids.get(id).slice().sort((p, q) => num.get(p) - num.get(q));
            const b = blocks.get(id);
            let s = b.code.join('\n');
            if (s) s += '\n';
            if (b.sw) {
                const g = new Map();
                b.sw[1].forEach((t, i) => { if (!g.has(t)) g.set(t, []); g.get(t).push(i); });
                s += `switch(${b.cond}){`;
                for (const [t, c] of g) if (t !== b.sw[0]) s += c.map((i) => `case ${i}:`).join('') + branch(id, t);
                s += `default:${branch(id, b.sw[0])}}`;
            } else if (b.cond) s += `if(${b.cond}){${branch(id, b.succ[0])}}\n${branch(id, b.succ[1])}`;
            else if (b.succ.length) s += branch(id, b.succ[0]);
            for (const y of ys) {
                const tail = `break b${y};`;
                if (s.endsWith(tail)) s = s.slice(0, -tail.length);
                s = s.includes(tail) ? `b${y}:{${s}}\n${tree(y)}` : `${s}\n${tree(y)}`;
            }
            if (loops.has(id)) s = `l${id}:for(;;){${s}}`;
            return s;
        };
        return tree(0);
    }

    // Fonctions avec try/catch : automate, un numero par bloc
    machine(blocks) {
        const ids = this.order.slice().sort((a, b) => a - b);
        const go = (s) => `{pc=${s};continue;}`;
        const handlers = this.b.ex.map((e) => {
            const T = e.type ? this.C.global(this.abc.mn[e.type]) : null;
            const nat = e.type && !T && this.C.native(this.abc.mn[e.type]) ? this.abc.mn[e.type].name : null;
            const test = T ? `&&$.is(ex,${this.C.ref(T)})` : nat ? `&&$.is(ex,${nat})` : '';
            return `if(pc>=${e.from}&&pc<${e.to}${test}){pc=${e.target};continue;}`;
        }).join('');
        const cases = ids.map((id) => {
            const b = blocks.get(id);
            let s = b.code.join('\n');
            if (b.sw) s += `\nswitch(${b.cond}){${b.sw[1].map((t, i) => `case ${i}:${go(t)}`).join('')}default:${go(b.sw[0])}}`;
            else if (b.cond) s += `\nif(${b.cond})${go(b.succ[0])}\n${go(b.succ[1])}`;
            else if (b.succ.length) s += '\n' + go(b.succ[0]);
            return `case ${id}:${s}`;
        });
        return `let pc=0,ex;for(;;){try{switch(pc){${cases.join('\n')}\n}return;}catch(e){ex=$.err(e);${handlers}throw e;}}`;
    }
}

module.exports = { Compiler, qual };
