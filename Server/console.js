/*
 * Console de moderation (/console) : ses scripts /scripts/console/*.php et leurs donnees.
 *
 * La console envoie sa session et lit des variables en reponse (RESULT=1&NB=2&...).
 * Les droits sont verifies ici et dans le jeu : la console les cache seulement.
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const auth = require('./auth.js');
const limiter = require('./limiter.js');
const adresses = require('./adresses.js');
const { REDEMARRER } = require('./superviseur.js');

const CONSOLE_GRADE = 200; // grade minimum pour entrer dans la console
const LOG_DAYS = 90; // duree de conservation des connexions
const MAX_DUREE = 999; // minutes de prison, maximum de la console

// Grade minimum par defaut de chaque droit, dans l'ordre du message 6/7
const DROITS = {
    AKBCHANGE: 500, DROITSCHANGE: 900, MSGMAP: 200, MSGALLMAP: 500, MSGALLUNI: 800, USERCASIER: 200,
    GRADESCHANGE: 800, INSULTRONCHANGE: 800, DROITSTELEPORTO: 200, MODOFORUM: 800, ADVACCESS: 800,
    DAILYMSGCHANGE: 800, FREEPRISON: 500, TRACKMP: 800, LIGHTEFFECT: 200, USERCASIERADV: 500, AKBMANAGER: 800,
    DROITSTELEPORTS: 200, DROITSVINSULTRON: 200, LVLNAMECHANGE: 800, SECRETALLOW: 900, IPLOGDB: 800,
    KICKCONSOLE: 800, UPDATEPSEUDO: 500, MASSBAN: 800, VIEWIP: 800
};
// Autres reglages. Web radio : jours (un bit par jour, a partir du lundi), debut et fin en minutes
const REGLAGES = { MAX_CON: 1000, RADIO_JOURS: 127, RADIO_DEBUT: 0, RADIO_FIN: 1440 };

const now = () => Math.floor(Date.now() / 1000);
const text = (value, max = 1000) => typeof value == 'string' ? value.slice(0, max) : '';
const int = (value, min, max) => Math.min(max, Math.max(min, Math.floor(Number(value)) || 0));
const html = (value) => String(value).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const variables = (values) => Object.entries(values).map(([key, value]) => key + '=' + encodeURIComponent(value ?? '')).join('&');

// Liste de lignes -> NB, CLE_0, CLE_1...
function liste(rows) {
    const values = { NB: rows.length };
    rows.forEach((row, i) => {
        for (const key in row) values[key + '_' + i] = row[key];
    });
    return values;
}

/**
 * @param db base de donnees (better-sqlite3)
 * @param conf configuration partagee avec les univers
 * @param univers les serveurs de jeu
 * @param suivi suivi de joueurs, a prevenir des changements de grade
 * @returns ce dont les univers ont besoin (droits, casier, connexions)
 */
function setupConsole(app, db, conf, univers, suivi) {
    db.exec(`
        CREATE TABLE IF NOT EXISTS console_casier (id INTEGER PRIMARY KEY, uid INTEGER NOT NULL, type TEXT NOT NULL, data TEXT NOT NULL, duree INTEGER NOT NULL, auteur TEXT NOT NULL, date INTEGER NOT NULL);
        CREATE INDEX IF NOT EXISTS console_casier_uid ON console_casier (uid, date);
        CREATE TABLE IF NOT EXISTS console_connexions (id INTEGER PRIMARY KEY, uid INTEGER NOT NULL, pseudo TEXT NOT NULL, ip INTEGER NOT NULL, console INTEGER NOT NULL, date INTEGER NOT NULL);
        CREATE INDEX IF NOT EXISTS console_connexions_uid ON console_connexions (uid, date);
        CREATE INDEX IF NOT EXISTS console_connexions_ip ON console_connexions (ip);
        CREATE INDEX IF NOT EXISTS console_connexions_date ON console_connexions (date);
        CREATE TABLE IF NOT EXISTS console_motifs (id INTEGER PRIMARY KEY, description TEXT NOT NULL, motif TEXT NOT NULL, duree INTEGER NOT NULL, lvlmp INTEGER NOT NULL, lvlkick INTEGER NOT NULL, lvlban INTEGER NOT NULL);
        CREATE TABLE IF NOT EXISTS console_grades (id INTEGER PRIMARY KEY, level INTEGER NOT NULL, xp INTEGER NOT NULL, name TEXT NOT NULL);
        CREATE TABLE IF NOT EXISTS console_pensees (id INTEGER PRIMARY KEY AUTOINCREMENT, text TEXT NOT NULL, multi INTEGER NOT NULL);
        CREATE TABLE IF NOT EXISTS console_pensees_vues (pensee INTEGER NOT NULL, uid INTEGER NOT NULL, PRIMARY KEY (pensee, uid));
        CREATE TABLE IF NOT EXISTS console_assistance (id INTEGER PRIMARY KEY, uid INTEGER NOT NULL, pseudo TEXT NOT NULL, message TEXT NOT NULL, date INTEGER NOT NULL);
        CREATE TABLE IF NOT EXISTS console_reglages (cle TEXT PRIMARY KEY, valeur INTEGER NOT NULL);
    `);
    // personne n'est en jeu quand le serveur demarre
    db.prepare('UPDATE users SET online_chat = 0 WHERE online_chat != 0').run();

    // Listes de depart (console-defaut.json), une seule fois : on peut ensuite tout changer ou vider dans la console
    if (!db.prepare("SELECT 1 FROM console_reglages WHERE cle = 'LISTES_REMPLIES'").get()) db.transaction(() => {
        const defaut = JSON.parse(fs.readFileSync(path.join(__dirname, 'console-defaut.json')));
        const vide = (table) => !db.prepare(`SELECT 1 FROM ${table}`).get();
        if (vide('console_motifs')) {
            const insert = db.prepare('INSERT INTO console_motifs (motif, description, duree, lvlmp, lvlkick, lvlban) VALUES (?, ?, ?, ?, ?, ?)');
            for (const [description, motif, duree] of defaut.motifs) insert.run(motif, description, duree, CONSOLE_GRADE, CONSOLE_GRADE, CONSOLE_GRADE);
        }
        if (vide('console_grades')) {
            const insert = db.prepare('INSERT INTO console_grades (level, xp, name) VALUES (?, ?, ?)');
            for (const grade of defaut.grades) insert.run(...grade);
        }
        if (!Object.keys(conf.badword).length) {
            conf.badword = defaut.insultes;
            fs.writeFileSync('badword.json', JSON.stringify(conf.badword, null, '\t'));
        }
        db.prepare("INSERT INTO console_reglages VALUES ('LISTES_REMPLIES', 1)").run();
    })();

    const purge = () => db.prepare('DELETE FROM console_connexions WHERE date < ?').run(now() - LOG_DAYS * 86400);
    purge();
    setInterval(purge, 86400 * 1000).unref();

    const reglages = { ...DROITS, ...REGLAGES };
    for (const { cle, valeur } of db.prepare('SELECT * FROM console_reglages').all()) if (cle in reglages) reglages[cle] = valeur;
    function regler(cle, valeur) {
        db.prepare('INSERT OR REPLACE INTO console_reglages VALUES (?, ?)').run(cle, valeur);
        reglages[cle] = valeur;
    }

    const autorise = (grade, droit) => grade >= CONSOLE_GRADE && grade >= reglages[droit];
    const getUser = (uid) => db.prepare('SELECT * FROM users WHERE ID = ?').get(int(uid, 0, 0xffffffff));
    const getSession = (session) => typeof session == 'string' && session.length >= 32
        && db.prepare('SELECT * FROM users WHERE session = ? AND grade >= ?').get(session, CONSOLE_GRADE);

    // Joueurs et consoles de tous les univers
    const clients = () => univers.flatMap((serveur) => Object.values(serveur.userList));
    const enLigne = (uid) => clients().filter((client) => client.uid == uid);

    function addCasier(uid, type, data, auteur, duree = 0) {
        db.prepare('INSERT INTO console_casier (uid, type, data, duree, auteur, date) VALUES (?, ?, ?, ?, ?, ?)').run(uid, type, text(data), duree, auteur, now());
    }

    // Adresse visible par ce membre de la console : la derniere du joueur, ou 0
    function derniereIp(moi, uid, grade) {
        if (!autorise(moi.grade, 'VIEWIP') || (uid != moi.ID && grade >= moi.grade)) return 0;
        const row = db.prepare('SELECT ip FROM console_connexions WHERE uid = ? ORDER BY date DESC, id DESC LIMIT 1').get(uid);
        return row ? row.ip : 0;
    }

    /*
     * Declare un script. traite(donnees, membre) renvoie les variables de la reponse.
     * droit : un droit, ou une liste dont un seul suffit.
     */
    function script(name, droit, traite, refus = { RESULT: 0 }) {
        app.post(`/scripts/console/${name}.php`, (req, res) => {
            const moi = getSession(req.body.SESSION);
            const droits = droit ? [].concat(droit) : [];
            if (!moi || (droits.length && !droits.some((nom) => autorise(moi.grade, nom)))) return res.send(variables(refus));
            try {
                const reponse = traite(req.body, moi);
                Buffer.isBuffer(reponse) ? res.type('application/octet-stream').send(reponse) : res.send(variables(reponse));
            } catch (err) {
                console.error(err);
                res.send(variables({ RESULT: 0 }));
            }
        });
    }

    // --- Connexion ---

    app.post('/scripts/console/getsession.php', async (req, res) => {
        const { LOGIN, PASS } = req.body;
        const refuse = () => res.send('RESULT=0');
        if (typeof LOGIN != 'string' || typeof PASS != 'string' || !limiter.tryLogin(req.ip, LOGIN)) return refuse();
        try {
            for (const user of db.prepare('SELECT ID, password, session, grade FROM users WHERE login = ?').all(LOGIN)) {
                if (!await auth.checkPassword(PASS, user.password)) continue;
                limiter.loginSucceeded(req.ip, LOGIN);
                if (user.grade < CONSOLE_GRADE) return refuse();
                // garde la session en cours, pour ne pas deconnecter le joueur du site
                let session = user.session;
                if (!session || session.length < 32) {
                    session = crypto.randomBytes(16).toString('hex');
                    db.prepare('UPDATE users SET session = ? WHERE ID = ?').run(session, user.ID);
                }
                return res.send('RESULT=1&SESSION=' + session);
            }
        } catch (err) {
            console.error(err);
        }
        refuse();
    });
    script('keepalive', null, () => ({ RESULT: 1 }));
    // La session est celle du site et du jeu : quitter la console ne doit pas les deconnecter
    script('clearsession', null, () => ({ RESULT: 1 }));

    // --- Motifs de sanction ---

    script('getAKBList', null, () => ({
        RESULT: 1,
        ...liste(db.prepare('SELECT description "DESC", motif MOTIF, duree DURE, lvlmp LVLMP, lvlkick LVLKICK, lvlban LVLBAN FROM console_motifs ORDER BY id').all())
    }));
    script('setAKBList', 'AKBMANAGER', db.transaction((data) => {
        db.prepare('DELETE FROM console_motifs').run();
        const insert = db.prepare('INSERT INTO console_motifs (description, motif, duree, lvlmp, lvlkick, lvlban) VALUES (?, ?, ?, ?, ?, ?)');
        for (let i = 0; i < int(data.NB, 0, 500); i++) {
            insert.run(text(data['DESC_' + i]), text(data['MOTIF_' + i]), int(data['DURE_' + i], 0, MAX_DUREE),
                int(data['LVLMP_' + i], 0, 65535), int(data['LVLKICK_' + i], 0, 65535), int(data['LVLBAN_' + i], 0, 65535));
        }
        return { RESULT: 1 };
    }));

    /**
     * Sanction permise ? Un motif libre demande le droit AKBCHANGE, sinon il doit venir de la liste.
     * @param niveau lvlmp, lvlkick ou lvlban
     * @returns null si refusee, sinon la duree a appliquer
     */
    function sanction(grade, niveau, motif, duree = 0) {
        if (autorise(grade, 'AKBCHANGE')) return int(duree, 0, MAX_DUREE);
        const connu = db.prepare('SELECT * FROM console_motifs WHERE motif = ?').all(motif).find((row) => grade >= row[niveau]);
        return connu ? Math.min(connu.duree, int(duree, 0, MAX_DUREE)) : null;
    }

    // --- Reglages et droits ---

    script('advServer', 'ADVACCESS', (data) => {
        if (data.ACT == 'SET') regler('MAX_CON', int(data.MAX_CON, 0, 65535));
        return { RESULT: 1, MAX_CON: reglages.MAX_CON };
    });

    script('setDroits', 'DROITSCHANGE', db.transaction((data, moi) => {
        // On ne touche pas a un droit que l'on n'a pas, et on ne peut pas se l'enlever a soi-meme
        for (const droit in DROITS) if (data[droit] !== undefined && autorise(moi.grade, droit)) regler(droit, int(data[droit], 0, moi.grade));
        return { RESULT: 1 };
    }));

    script('getGradeUser', 'GRADESCHANGE', (data) => {
        const user = getUser(data.UID);
        return user ? { RESULT: 1, GRADE: user.grade } : { RESULT: 0 };
    });
    script('setGradeUser', 'GRADESCHANGE', (data, moi) => {
        const user = getUser(data.UID);
        const grade = Number(data.GRADE);
        // Seulement en dessous de son propre grade, avant comme apres
        if (!user || user.grade >= moi.grade || !Number.isInteger(grade) || grade < 0 || grade >= moi.grade) return { RESULT: 0 };
        db.prepare('UPDATE users SET grade = ? WHERE ID = ?').run(grade, user.ID);
        addCasier(user.ID, 'INFO', `Grade changé : ${user.grade} -> ${grade}`, moi.pseudo);
        for (const client of enLigne(user.ID)) {
            client.grade = grade;
            if (!client.isConsole) suivi.grade(client);
            if (client.isConsole && grade < CONSOLE_GRADE) client.sendError('Ton grade ne permet plus d\'utiliser la console.');
        }
        return { RESULT: 1 };
    });

    script('gradesNameList', 'LVLNAMECHANGE', (data) => {
        if (data.NEW) db.prepare("INSERT INTO console_grades (level, xp, name) VALUES (0, 0, 'Nouveau')").run();
        if (data.REMOVEID) db.prepare('DELETE FROM console_grades WHERE id = ?').run(int(data.REMOVEID, 0, 1e9));
        if (data.SAVEID) {
            db.prepare('UPDATE console_grades SET level = ?, xp = ?, name = ? WHERE id = ?')
                .run(int(data.GRADE, 0, 65535), int(data.XP, 0, 0xffffffff), text(data.NAME, 100), int(data.SAVEID, 0, 1e9));
        }
        return { RESULT: 1, ...liste(db.prepare('SELECT id ID, level LEVEL, xp XP, name NAME FROM console_grades ORDER BY level, xp').all()) };
    }, { RESULT: 0, ERROR: 1 });

    // --- Insultron : badword.json, lu par le jeu dans conf.badword ---

    script('getInsultronList', ['INSULTRONCHANGE', 'DROITSVINSULTRON'], () => ({
        RESULT: 1,
        ...liste(Object.entries(conf.badword).map(([QUERY, mot]) => ({
            QUERY, PTSALERT: mot[0], REPLACE: mot[1], PUBLIC: +!!mot[2], PRIVE: +!!mot[3], EXTRACHAR: +!!mot[4], CENSURE: +!!mot[5], CENSUREALL: +!!mot[6]
        })))
    }));
    script('setInsultronList', 'INSULTRONCHANGE', (data) => {
        const mots = {};
        for (let i = 0; i < int(data.NB, 0, 1000); i++) {
            const query = text(data['QUERY_' + i], 200);
            const flag = (name) => data[name + '_' + i] == 1;
            if (query) mots[query] = [int(data['PTSALERT_' + i], 0, 127), text(data['REPLACE_' + i], 200), flag('PUBLIC'), flag('PRIVE'), flag('EXTRACHAR'), flag('CENSURE'), flag('CENSUREALL')];
        }
        fs.writeFileSync('badword.json', JSON.stringify(mots, null, '\t'));
        conf.badword = mots;
        return { RESULT: 1 };
    });

    // --- Brillance ---

    script('getLightEffect', null, (data, moi) => ({ RESULT: 1, LIGHT: moi.briller ? 1 : 0, COLOR: parseInt(moi.brillance, 16) || 0 }));
    script('setLightEffect', 'LIGHTEFFECT', (data, moi) => {
        const color = int(data.COLOR, 0, 0xffffff).toString(16).padStart(6, '0').toUpperCase();
        db.prepare('UPDATE users SET briller = ?, brillance = ? WHERE ID = ?').run(data.LIGHT == 1 ? 1 : 0, color, moi.ID);
        return { RESULT: 1 };
    });

    // --- Pensees du jour ---

    script('dailyMessage', 'DAILYMSGCHANGE', db.transaction((data, moi) => {
        let id = 0;
        if (data.NEWONE) id = db.prepare("INSERT INTO console_pensees (text, multi) VALUES ('Nouvelle pensée', 0)").run().lastInsertRowid;
        if (data.SAVEONE) {
            id = int(data.SAVEID, 0, 1e9);
            db.prepare('UPDATE console_pensees SET text = ?, multi = ? WHERE id = ?').run(text(data.TEXT, 20000), data.MULTI == 1 ? 1 : 0, id);
            // NEW : a remontrer a tout le monde. OLD : comme deja vue par tous les joueurs actuels.
            if (data.NEW == 1) db.prepare('DELETE FROM console_pensees_vues WHERE pensee = ?').run(id);
            else if (data.OLD == 1) db.prepare('INSERT OR IGNORE INTO console_pensees_vues SELECT p.id, u.ID FROM console_pensees p, users u WHERE p.id = ?').run(id);
        }
        if (data.DELONE) {
            const remove = int(data.REMOVEID, 0, 1e9);
            db.prepare('DELETE FROM console_pensees WHERE id = ?').run(remove);
            db.prepare('DELETE FROM console_pensees_vues WHERE pensee = ?').run(remove);
        }
        return { RESULT: 1, ID: id, ...liste(db.prepare('SELECT id ID, text TEXT, multi MULTI FROM console_pensees ORDER BY id').all()) };
    }));

    // Demande par le jeu toutes les heures : une pensee pas encore vue, sinon une de celles a repeter
    app.post('/scripts//chat/dailyMessage.php', (req, res) => {
        const session = req.query.SESSION;
        const user = typeof session == 'string' && session.length >= 32 && db.prepare('SELECT ID FROM users WHERE session = ?').get(session);
        let pensee;
        if (user) {
            pensee = db.prepare('SELECT * FROM console_pensees WHERE id NOT IN (SELECT pensee FROM console_pensees_vues WHERE uid = ?) ORDER BY id LIMIT 1').get(user.ID)
                || db.prepare('SELECT * FROM console_pensees WHERE multi = 1 ORDER BY RANDOM() LIMIT 1').get();
            if (pensee) db.prepare('INSERT OR IGNORE INTO console_pensees_vues VALUES (?, ?)').run(pensee.id, user.ID);
        }
        res.send(variables({ MSG: pensee ? pensee.text : '' }));
    });

    // --- Casier judiciaire ---

    const lireCasier = (uid) => db.prepare('SELECT * FROM console_casier WHERE uid = ? ORDER BY date DESC, id DESC').all(uid);
    const totaux = (casier) => {
        const bans = casier.filter((row) => row.type == 'BAN');
        return { kicks: casier.filter((row) => row.type == 'KICK').length, bans: bans.length, duree: bans.reduce((total, row) => total + row.duree, 0) };
    };

    script('getCasierJudiciere', ['USERCASIER', 'USERCASIERADV'], (data) => {
        const casier = lireCasier(int(data.UID, 0, 0xffffffff));
        const total = totaux(casier);
        return {
            RESULT: 1, TOTKICK: total.kicks, TOTBAN: total.bans, TOTBANDURE: total.duree,
            ...liste(casier.slice(0, 200).map((row) => ({ DATA: `[${row.auteur}] ${row.data}`, TYPE: row.type, NB: row.duree, DATE: row.date })))
        };
    });
    script('casierJudiciereAdd', ['USERCASIER', 'USERCASIERADV'], db.transaction((data, moi) => {
        const info = text(data.DATA).trim();
        const uids = data.NB === undefined ? [data.UID] : Array.from({ length: int(data.NB, 0, 1000) }, (_, i) => data['UID_' + i]);
        const users = uids.map(getUser);
        if (!info || !users.length || users.includes(undefined)) return { RESULT: 0 };
        for (const user of users) addCasier(user.ID, 'INFO', info, moi.pseudo);
        return { RESULT: 1 };
    }));

    app.get('/scripts/console/casierJudiciere.php', (req, res) => {
        const moi = getSession(req.query.SESSION);
        const user = moi && (autorise(moi.grade, 'USERCASIER') || autorise(moi.grade, 'USERCASIERADV')) && getUser(req.query.UID);
        res.set({ 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' });
        if (!user) return res.status(moi ? 404 : 403).send(moi ? 'Casier introuvable.' : 'Accès refusé.');
        const casier = lireCasier(user.ID);
        const total = totaux(casier);
        const types = { BAN: 'Prison', KICK: 'Kick', INFO: 'Info', LIBERE: 'Libération', FORUM_BAN: 'Ban forum' };
        res.send(`<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><title>Casier de ${html(user.pseudo)}</title>
<style>body{font:14px Verdana,sans-serif;margin:20px}table{border-collapse:collapse}td,th{border:1px solid #aaa;padding:5px 9px;text-align:left}
.BAN,.FORUM_BAN{background:#f6b6b6}.KICK{background:#f5d3a8}.INFO{background:#d0d0ec}.LIBERE{background:#b5ecc9}</style></head><body>
<h1>Casier judiciaire de ${html(user.pseudo)}</h1>
<p>${total.kicks} kick(s), ${total.bans} mise(s) en prison (${Math.round(total.duree / 6) / 10} heures)</p>
<table><tr><th>Date</th><th>Type</th><th>Durée</th><th>Par</th><th>Détail</th></tr>
${casier.map((row) => `<tr class="${html(row.type)}"><td>${new Date(row.date * 1000).toLocaleString('fr-FR')}</td><td>${html(types[row.type] || row.type)}</td><td>${row.type == 'BAN' ? row.duree + ' min' : ''}</td><td>${html(row.auteur)}</td><td>${html(row.data)}</td></tr>`).join('\n')}
</table></body></html>`);
    });

    script('updatePseudo', 'UPDATEPSEUDO', (data, moi) => {
        const user = getUser(data.UID);
        if (!user) return { RESULT: 3 };
        if (user.grade >= moi.grade) return { RESULT: 2 };
        if (user.pseudo == user.login || db.prepare('SELECT 1 FROM users WHERE pseudo = ? COLLATE NOCASE AND ID != ?').get(user.login, user.ID)) return { RESULT: 3 };
        db.prepare('UPDATE users SET pseudo = login WHERE ID = ?').run(user.ID);
        addCasier(user.ID, 'INFO', `Pseudo « ${user.pseudo} » remplacé par le login « ${user.login} »`, moi.pseudo);
        return { RESULT: 1 };
    });

    // --- Recherche de joueurs ---

    script('searchUser', null, (data, moi) => {
        if (data.PSEUDO === undefined) {
            const user = getUser(data.UID);
            return user ? { RESULT: 1, UID: user.ID, login: user.login, pseudo: user.pseudo, grade: user.grade } : { RESULT: 0, UID: text(data.UID, 20) };
        }
        const motif = '%' + text(data.PSEUDO, 50).replace(/[\\%_]/g, '\\$&') + '%';
        const users = db.prepare("SELECT ID, pseudo, grade FROM users WHERE pseudo LIKE ? ESCAPE '\\' OR login LIKE ? ESCAPE '\\' ORDER BY pseudo LIMIT 100").all(motif, motif);
        return { RESULT: 1, ...liste(users.map((user) => ({ PSEUDO: user.pseudo, UID: user.ID, IP: derniereIp(moi, user.ID, user.grade) }))) };
    });

    script('getUserListing', null, (data, moi) => {
        const tris = ['pseudo ASC', 'grade DESC', 'online DESC'];
        const tri = text(data.SORTBY).split(',').filter((nom) => tris.includes(nom)).map((nom) => nom.replace('online', 'online_chat'));
        const users = db.prepare(`SELECT ID, pseudo, grade, online_chat FROM users ORDER BY ${[...tri, 'ID'].join(', ')} LIMIT 100 OFFSET ?`).all(int(data.START, 0, 1e9));
        return {
            RESULT: 1, TOT: db.prepare('SELECT COUNT(*) nb FROM users').get().nb,
            ...liste(users.map((user) => ({ UID: user.ID, PSEUDO: user.pseudo, IP: derniereIp(moi, user.ID, user.grade), ONLINE: user.online_chat })))
        };
    });

    script('getUserByIp', 'VIEWIP', (data, moi) => ({
        RESULT: 1,
        ...liste(db.prepare(`SELECT ID UID, pseudo PSEUDO, grade GRADE, online_chat ONLINE FROM users
            WHERE ID IN (SELECT uid FROM console_connexions WHERE ip = ? AND ip != 0) AND (grade < ? OR ID = ?) ORDER BY pseudo LIMIT 500`).all(int(data.IP, 0, 0xffffffff), moi.grade, moi.ID))
    }));

    // Connexions au jeu par heure de la semaine : 168 nombres, a partir du dimanche a minuit
    script('getWeekAccess', null, (data) => {
        const heures = new Array(168).fill(0);
        for (const { date } of db.prepare('SELECT date FROM console_connexions WHERE uid = ? AND console = 0').all(int(data.UID, 0, 0xffffffff))) {
            const jour = new Date(date * 1000);
            heures[jour.getDay() * 24 + jour.getHours()]++;
        }
        return { RESULT: 1, DATA: heures.join(',') };
    });

    // Journal des connexions, en binaire : date, uid, ip, pseudo, console
    script('IPLogDB', 'IPLOGDB', (data) => {
        const rows = db.prepare('SELECT * FROM console_connexions WHERE date BETWEEN ? AND ? ORDER BY date DESC, id DESC').all(int(data.BACKTO, 0, 0xffffffff), int(data.STARTAT, 0, 0xffffffff));
        return Buffer.concat(rows.map((row) => {
            const pseudo = Buffer.from(row.pseudo, 'latin1');
            const record = Buffer.alloc(15 + pseudo.length);
            record.writeUInt32BE(row.date, 0);
            record.writeUInt32BE(row.uid, 4);
            record.writeUInt32BE(row.ip, 8);
            record.writeUInt16BE(pseudo.length, 12);
            pseudo.copy(record, 14);
            record[14 + pseudo.length] = row.console ? 0x80 : 0;
            return record;
        }));
    });

    // --- Divers ---

    script('assistance', null, (data, moi) => {
        const message = text(data.MESSAGE, 5000).trim();
        if (message) db.prepare('INSERT INTO console_assistance (uid, pseudo, message, date) VALUES (?, ?, ?, ?)').run(moi.ID, moi.pseudo, message, now());
        for (const serveur of univers) {
            for (const client of Object.values(serveur.console)) if (message && client.grade >= 800) client.consoleInfo(`Assistance demandée par ${moi.pseudo} : ${message}`);
        }
        return { RESULT: 1 };
    });

    // Messages a tous les joueurs (courrier.js) : liste de ceux qui attendent, puis envoi
    app.get('/scripts/console/mailerAdmin.php', (req, res) => {
        const moi = getSession(req.query.session);
        if (!moi || !autorise(moi.grade, 'ADVACCESS')) return res.send(variables({ RES: 0 }));
        if (req.query.action == 2) return res.send(variables({ RES: conf.courrier.envoyer(req.query.mailingid) ? 1 : 0 }));
        const attente = conf.courrier.enAttente(), reponse = { RES: 1, NB: attente.length };
        attente.forEach(({ id, titre }, i) => Object.assign(reponse, { ['MID_' + i]: id, ['MDESC_' + i]: titre }));
        res.send(variables(reponse));
    });

    // --- Web radio ---

    const radio = {
        lire: () => [reglages.RADIO_JOURS, reglages.RADIO_DEBUT, reglages.RADIO_FIN],
        regler(jours, debut, fin) {
            regler('RADIO_JOURS', int(jours, 0, 127));
            regler('RADIO_DEBUT', int(debut, 0, 1440));
            regler('RADIO_FIN', int(fin, 0, 1440));
            radio.verifier();
        },
        // a l'heure du chat, qui est l'heure universelle
        ouverte() {
            const date = new Date();
            const minute = date.getUTCHours() * 60 + date.getUTCMinutes();
            return !!(reglages.RADIO_JOURS >> ((date.getUTCDay() + 6) % 7) & 1) && minute >= reglages.RADIO_DEBUT && minute < reglages.RADIO_FIN;
        },
        // previent les joueurs quand la radio ouvre ou ferme
        verifier() {
            if (radio.ouverte() == etatRadio) return;
            etatRadio = !etatRadio;
            for (const client of clients()) client.sendRadio();
        }
    };
    let etatRadio = radio.ouverte();
    setInterval(radio.verifier, 15 * 1000).unref();

    // --- Etat et arret du serveur ---

    // Ecrit l'etat du serveur dans logs/ et renvoie le nom du fichier
    function ecrireEtat(auteur, stats) {
        const date = new Date();
        const memoire = process.memoryUsage();
        const noms = ['connexions', 'deconnexions', 'connexions TCP', 'octets envoyes', 'octets recus', 'messages envoyes', 'messages recus', 'passages dans l\'Insultron', 'recherches par PID', 'recherches par UID', 'entrees sur une carte', 'recherches par pseudo'];
        const lignes = [
            `Etat du serveur le ${date.toLocaleString('fr-FR')}, demande par ${auteur}`,
            `En marche depuis ${Math.floor(process.uptime() / 60)} minutes, memoire ${Math.round(memoire.rss / 1048576)} Mo`,
            '', 'Depuis le demarrage :', ...noms.map((nom, i) => `  ${nom} : ${stats[i]}`)
        ];
        univers.forEach((serveur, i) => {
            const presents = Object.values(serveur.userList);
            lignes.push('', `Univers ${i + 1} : ${presents.length} connecte(s)`);
            for (const client of presents) lignes.push(`  ${client.pseudo} (compte ${client.uid || 'touriste'}, grade ${client.grade}) ${client.isConsole ? 'console' : 'carte ' + client.mapId}`);
        });
        fs.mkdirSync('logs', { recursive: true });
        const fichier = `logs/etat-${date.toISOString().slice(0, 19).replace(/[T:]/g, '-')}.txt`;
        fs.writeFileSync(fichier, lignes.join('\n') + '\n');
        return fichier;
    }

    // Deconnecte tout le monde (ce qui enregistre les positions), puis arrete ou redemarre le serveur
    function arreter(motif, redemarre) {
        for (const client of clients()) client.sendError(motif || 'Le serveur est arrêté.');
        setTimeout(() => process.exit(redemarre ? REDEMARRER : 0), 1000);
    }

    return {
        clients,
        univers,
        radio,
        ecrireEtat,
        arreter,
        autorise,
        sanction,
        addCasier,
        getUser,
        droits: () => Object.keys(DROITS).map((droit) => reglages[droit]),
        maxJoueurs: () => reglages.MAX_CON,
        addConnexion: (uid, pseudo, ip, surConsole) => {
            db.prepare('INSERT INTO console_connexions (uid, pseudo, ip, console, date) VALUES (?, ?, ?, ?, ?)').run(uid, pseudo, ip, surConsole ? 1 : 0, now());
        }
    };
}

module.exports = setupConsole;
