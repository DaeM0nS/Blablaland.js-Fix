/*
 * Profil des joueurs : informations, avatar, signature, statut et tags.
 *
 * Genre, pays, avatar et signature sont dans la table users ; le reste dans site_profils et site_tags.
 */
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const express = require('express');
const auth = require('./auth.js');
const limiter = require('./limiter.js');

const DOSSIER_ENVOIS = path.join(__dirname, 'envois'); // images envoyees par les joueurs, hors de git
const MAX_AVATAR = 300 * 1024;
const MAX_SIGNATURE = 2000;
const MAX_TAGS = 30;
const COULEURS_TAGS = ['#6f9900', '#c97700', '#8e64a5', '#601786', '#0354E1'];
const GRADE_MODERATION = 200;
const XP_LOGIN = 500; // experience demandee pour changer de login

const GENRES = [['Mystère', 'mystery.png'], ['Gars', 'boy.png'], ['Fille', 'female.png']];
const PAYS = {
    DE: 'Allemagne', AU: 'Australie', AT: 'Autriche', BE: 'Belgique', CA: 'Canada', DK: 'Danemark', ES: 'Espagne', US: 'Etats-Unis',
    FI: 'Finlande', FR: 'France', ZZ: 'France d\'outre-mer', IE: 'Irlande', IT: 'Italie', LU: 'Luxembourg', MA: 'Maroc', NO: 'Norvège',
    NL: 'Pays-Bas', PT: 'Portugal', UK: 'Royaume-Uni', RU: 'Russie', SE: 'Suède', CH: 'Suisse', XX: 'Autre'
};

const SMILEYS = {
    ':)': 'content', ';)': 'wink', ':D': 'mdr', ':P': 'hopla', ':cool:': 'cool', ':lol:': 'fetard', ':love:': 'love', ':|': 'neutre',
    ':(': 'sad', ':snif:': 'larme', ':pleure:': 'pleure', ';P': 'na', ':o': 'ho', ':timide:': 'timide', ':grrr:': 'furieux',
    ':etonne:': 'etonne', ':/': 'deg', ':beurk:': 'beurk', ';(': 'grognon', ':?:': 'question', ':super:': 'super', ':nul:': 'nul',
    ':nolove:': 'nolove', ':music:': 'music', ':plop:': 'goutte', ':kiss:': 'kiss', ':caca:': 'caca', ':idee:': 'idee'
};

const escapeHtml = (texte) => String(texte ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');

// ---- BBCode de la signature

const imageSmiley = (code) => `<img src="/img/smileys/bbl_${SMILEYS[code]}.png" alt="${escapeHtml(code)}" title="${escapeHtml(code)}">`;
const codesSmileys = Object.keys(SMILEYS);
const motifSmileys = new RegExp('\\[url[\\s\\S]*?\\[/url\\]|https?://\\S+|'
    + [...codesSmileys].sort((a, b) => b.length - a.length).map((code) => code.replace(/[()|?/]/g, '\\$&')).join('|'), 'g');

const BALISES = [
    [/\[(b|i|u|s)\]([\s\S]*?)\[\/\1\]/g, '<$1>$2</$1>'],
    [/\[(left|center|right)\]([\s\S]*?)\[\/\1\]/g, '<div style="text-align:$1">$2</div>'],
    [/\[size=(50|85|100|150|200)\]([\s\S]*?)\[\/size\]/g, '<span class="taille-$1">$2</span>'],
    [/\[color=(#[0-9a-fA-F]{3,6}|[a-zA-Z]{3,20})\]([\s\S]*?)\[\/color\]/g, '<span style="color:$1">$2</span>'],
    [/\[quote\]([\s\S]*?)\[\/quote\]/g, '<blockquote>$1</blockquote>'],
    [/\[url\](https?:\/\/[^\s[\]]+)\[\/url\]/g, '<a href="$1" target="_blank" rel="noopener nofollow ugc">$1</a>'],
    [/\[url=(https?:\/\/[^\s[\]]+)\]([^[\]]*)\[\/url\]/g, '<a href="$1" target="_blank" rel="noopener nofollow ugc">$2</a>']
];

function bbcode(texte) {
    // Les smileys deviennent des caracteres reserves, remplaces a la fin : leur code ne se melange pas au HTML
    let html = escapeHtml(String(texte || '').replace(/[\uE000-\uF8FF]/g, '')
        .replace(motifSmileys, (code) => code in SMILEYS ? String.fromCharCode(0xE000 + codesSmileys.indexOf(code)) : code));
    for (const [motif, balise] of BALISES) {
        // plusieurs passages pour les balises imbriquees
        for (let i = 0, avant; i < 5 && avant !== html; i++) {
            avant = html;
            html = html.replace(motif, balise);
        }
    }
    return html.replace(/\r?\n|&#13;&#10;/g, '<br>').replace(/[\uE000-\uF8FF]/g, (c) => imageSmiley(codesSmileys[c.charCodeAt(0) - 0xE000]));
}

// ---- Images envoyees

// Le type est lu dans le fichier : celui annonce par le navigateur n'est pas fiable
function extensionImage(data) {
    if (!Buffer.isBuffer(data) || data.length < 12) return null;
    if (data.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex'))) return 'png';
    if (data.subarray(0, 3).equals(Buffer.from('ffd8ff', 'hex'))) return 'jpg';
    if (/^GIF8[79]a$/.test(data.toString('latin1', 0, 6))) return 'gif';
    return null;
}

/** @returns le nom du fichier cree, ou null si ce n'est pas une image acceptee */
function enregistrerImage(data) {
    const extension = extensionImage(data);
    if (!extension) return null;
    const nom = crypto.randomBytes(12).toString('hex') + '.' + extension;
    fs.mkdirSync(DOSSIER_ENVOIS, { recursive: true });
    fs.writeFileSync(path.join(DOSSIER_ENVOIS, nom), data);
    return nom;
}

const nomEnvoi = (nom) => /^[0-9a-f]{24}\.(png|jpg|gif)$/.test(nom || '');
const urlEnvoi = (nom) => nomEnvoi(nom) ? '/envois/' + nom : null;

function supprimerImage(nom) {
    if (nomEnvoi(nom)) fs.rmSync(path.join(DOSSIER_ENVOIS, nom), { force: true });
}

/** Recoit une image dans le corps de la requete, et repond en JSON (envoi.js) */
const recevoirImage = (max) => (req, res, next) => express.raw({ type: 'image/*', limit: max })(req, res, (err) =>
    err ? res.status(413).json({ erreur: `L'image est trop lourde, ${Math.round(max / 1024)} ko maximum.` }) : next());

const formulaireImage = (url, texte, max, options = '') => `<form class="envoi" data-url="${url}" data-max="${max}" ${options}>
    <label>${texte} <input type="file" accept="image/png,image/jpeg,image/gif" required></label>
    <button class="bouton bleu">Envoyer</button> <span class="erreur-envoi" role="alert"></span></form>`;

// ---- Lecture

function preparerTables(db) {
    db.exec(`
        CREATE TABLE IF NOT EXISTS site_profils (uid INTEGER PRIMARY KEY, site_web TEXT NOT NULL DEFAULT '', statut INTEGER);
        CREATE TABLE IF NOT EXISTS site_tags (uid INTEGER NOT NULL, nom TEXT NOT NULL COLLATE NOCASE, couleur TEXT NOT NULL, PRIMARY KEY (uid, nom));
    `);
}

// Noms donnes dans la console (fenetre "lvl Name") : statuts a debloquer avec l'XP, ou noms de grade
const lireStatuts = (db) => db.prepare('SELECT xp, name FROM console_grades WHERE level = 0 ORDER BY xp').all().map(({ xp, name }) => [xp, name]);

function nomGrade(db, grade) {
    if (grade < GRADE_MODERATION) return '';
    const connu = db.prepare('SELECT name FROM console_grades WHERE level > 0 AND level <= ? ORDER BY level DESC LIMIT 1').get(grade);
    return connu ? connu.name : 'Modérateur';
}

/** Complete un joueur (ID, xp, grade, genre, pays) avec ce qu'affiche son profil */
function completer(db, user) {
    const profil = db.prepare('SELECT site_web, statut FROM site_profils WHERE uid = ?').get(user.ID) || { site_web: '', statut: null };
    const debloques = lireStatuts(db).filter(([xp]) => xp <= user.xp);
    const choisi = debloques.find(([xp]) => xp === profil.statut);
    user.siteWeb = profil.site_web;
    user.statutChoisi = choisi ? choisi[0] : null;
    user.statuts = debloques;
    user.statut = (choisi || debloques[debloques.length - 1] || [0, ''])[1];
    user.gradeNom = nomGrade(db, user.grade);
    user.tags = db.prepare('SELECT nom, couleur FROM site_tags WHERE uid = ? ORDER BY nom').all(user.ID);
    [user.genreNom, user.genreImage] = GENRES[user.genre] || GENRES[0];
    user.paysNom = PAYS[user.pays] || '';
    return user;
}

const drapeau = (pays) => PAYS[pays] ? `<img src="/img/pays/${pays.toLowerCase()}.gif" alt="${escapeHtml(PAYS[pays])}">` : '';

// ---- Pages

const messages = {
    infos: ['succes', 'Tes informations ont été mises à jour.'],
    pseudo_format: ['erreur', 'Ce pseudo n\'est pas valide : 3 à 10 caractères, lettres et chiffres, sans caractères spéciaux sauf « - » et « _ ».'],
    pseudo_pris: ['erreur', 'Ce pseudo n\'est pas disponible.'],
    login: ['succes', 'Ton login a été changé. Utilise le nouveau à ta prochaine connexion.'],
    login_xp: ['erreur', `Il te faut ${XP_LOGIN} XP pour changer de login.`],
    login_format: ['erreur', 'Ce login n\'est pas valide : 3 à 10 caractères, lettres et chiffres, sans caractères spéciaux sauf « - » et « _ ».'],
    login_pris: ['erreur', 'Ce login n\'est pas disponible.'],
    login_mdp: ['erreur', 'Le mot de passe est incorrect.'],
    login_essais: ['erreur', 'Trop d\'essais. Réessaie dans 15 minutes.'],
    site: ['erreur', 'Le lien de ton site doit commencer par http:// ou https://.'],
    avatar: ['succes', 'Ton avatar a été mis à jour.'],
    avatar_retire: ['succes', 'Ton avatar a été retiré : ton skin est de nouveau affiché.'],
    signature: ['succes', 'Ta signature a été mise à jour.'],
    signature_longue: ['erreur', `Ta signature est trop longue (${MAX_SIGNATURE} caractères maximum).`],
    statut: ['succes', 'Ton statut a été mis à jour.'],
    statut_refuse: ['erreur', 'Tu n\'as pas encore débloqué ce statut.'],
    tag: ['succes', 'Tes tags ont été mis à jour.'],
    tag_format: ['erreur', 'Un tag fait entre 3 et 20 caractères.'],
    tag_max: ['erreur', `Tu as déjà ${MAX_TAGS} tags, c'est le maximum.`],
    modere: ['succes', 'Le profil a été modéré.']
};

function lireMessage(code) {
    if (typeof code != 'string' || !Object.hasOwn(messages, code)) return '';
    const [type, texte] = messages[code];
    return `<div class="alerte ${type}">${texte}</div>`;
}

/**
 * @param site mise en page et joueur connecte (site.js)
 * @param addCasier note une information dans le casier du joueur (console.js)
 */
function setupProfil(app, { db, site, clients, addCasier }) {
    const { joueur, envoyerCompte, bloc, icone } = site;

    app.use('/envois', express.static(DOSSIER_ENVOIS, { index: false, maxAge: '30d', setHeaders: (res) => res.set('X-Content-Type-Options', 'nosniff') }));

    // Page ou action reservee aux joueurs connectes
    const connecte = (action) => (req, res) => {
        const user = joueur(req);
        return user ? action(req, res, user) : res.redirect('/connexion');
    };
    const page = (url, titre, nomIcone, contenu) => app.get(url, connecte((req, res, user) => envoyerCompte(req, res, user, {
        titre, actif: url, contenu: lireMessage(req.query.m) + bloc('bleu', nomIcone, titre, `<div class="reglages">${contenu(user)}</div>`)
    })));

    // ---- Informations (le formulaire est dans /infocompte, avec le mot de passe)

    app.post('/compte/infos', connecte((req, res, user) => {
        const texte = (nom) => typeof req.body[nom] == 'string' ? req.body[nom].trim() : '';
        const pseudo = texte('pseudo');
        const siteWeb = texte('site_web').slice(0, 200);
        const genre = GENRES[texte('genre')] ? Number(texte('genre')) : 0;
        const pays = Object.hasOwn(PAYS, texte('pays')) ? texte('pays') : null;

        if (pseudo != user.pseudo) {
            if (!/^[A-Za-z0-9_-]{3,10}$/.test(pseudo)) return res.redirect('/infocompte?m=pseudo_format');
            if (db.prepare('SELECT 1 FROM users WHERE ID != ? AND (pseudo = ? COLLATE NOCASE OR login = ? COLLATE NOCASE)').get(user.ID, pseudo, pseudo)) return res.redirect('/infocompte?m=pseudo_pris');
        }
        if (siteWeb) {
            let url;
            try { url = new URL(siteWeb); } catch { /* lien invalide */ }
            if (!url || !/^https?:$/.test(url.protocol)) return res.redirect('/infocompte?m=site');
        }
        db.transaction(() => {
            db.prepare('UPDATE users SET pseudo = ?, genre = ?, pays = ? WHERE ID = ?').run(pseudo, genre, pays, user.ID);
            db.prepare('INSERT INTO site_profils (uid, site_web) VALUES (?, ?) ON CONFLICT (uid) DO UPDATE SET site_web = excluded.site_web').run(user.ID, siteWeb);
            if (pseudo != user.pseudo) addCasier(user.ID, 'INFO', `Changement de pseudo (${user.pseudo} => ${pseudo})`, 'Site');
        })();
        res.redirect('/infocompte?m=infos');
    }));

    // ---- Login

    // Les skins et la sauvegarde du jeu sont ranges par login
    const changerLogin = db.transaction((user, login) => {
        if (db.prepare('SELECT 1 FROM users WHERE ID != ? AND (pseudo = ? COLLATE NOCASE OR login = ? COLLATE NOCASE)').get(user.ID, login, login)) return false;
        db.prepare('UPDATE users SET login = ? WHERE ID = ?').run(login, user.ID);
        db.prepare('UPDATE skin SET login = ? WHERE login = ?').run(login, user.login);
        db.prepare('UPDATE chat SET login = ? WHERE login = ?').run(login, user.login);
        addCasier(user.ID, 'INFO', `Changement de login (${user.login} => ${login})`, 'Site');
        return true;
    });

    app.post('/compte/login', connecte(async (req, res, user) => {
        const { login, actuel } = req.body;
        const repondre = (code) => res.redirect('/infocompte?m=' + code);
        if (user.xp < XP_LOGIN) return repondre('login_xp');
        if (typeof login != 'string' || !/^[A-Za-z0-9_-]{3,10}$/.test(login)) return repondre('login_format');
        if (login == user.login) return repondre('login');
        // meme limite d'essais que la connexion
        if (!limiter.tryLogin(req.ip, user.login)) return repondre('login_essais');
        const { password } = db.prepare('SELECT password FROM users WHERE ID = ?').get(user.ID);
        if (typeof actuel != 'string' || !await auth.checkPassword(actuel, password)) return repondre('login_mdp');
        limiter.loginSucceeded(req.ip, user.login);
        if (!changerLogin(user, login)) return repondre('login_pris');
        for (const client of clients()) if (client.uid == user.ID) client.login = login; // en jeu, sans le deconnecter
        repondre('login');
    }));

    // ---- Avatar

    page('/compte/avatar', 'Changer d\'avatar', 'image', (user) => `
        <p>Choisis une image : elle remplacera ton skin en haut du site et sur ton profil.</p>
        ${user.avatar_image ? `<p><img class="photo" src="${urlEnvoi(user.avatar_image)}" alt="Ton avatar" width="90" height="90"></p>` : ''}
        ${formulaireImage('/compte/avatar', 'JPG, GIF ou PNG, 300 ko maximum. Affiché en 90x90 pixels.', MAX_AVATAR, 'data-cote="90"')}
        ${user.avatar_image ? '<form method="post" action="/compte/avatar/retirer"><button class="lien">Retirer mon avatar et afficher mon skin</button></form>' : ''}
        <script src="/envoi.js"></script>`);

    app.post('/compte/avatar', recevoirImage(MAX_AVATAR), (req, res) => {
        const user = joueur(req);
        if (!user) return res.status(401).json({ erreur: 'Tu n\'es plus connecté.' });
        const nom = enregistrerImage(req.body);
        if (!nom) return res.status(400).json({ erreur: 'Le format de l\'image n\'est pas accepté : JPG, GIF ou PNG.' });
        db.prepare('UPDATE users SET avatar_image = ? WHERE ID = ?').run(nom, user.ID);
        supprimerImage(user.avatar_image);
        res.json({ page: '/compte/avatar?m=avatar' });
    });

    function retirerAvatar(user) {
        db.prepare('UPDATE users SET avatar_image = NULL WHERE ID = ?').run(user.ID);
        supprimerImage(user.avatar_image);
    }

    app.post('/compte/avatar/retirer', connecte((req, res, user) => {
        retirerAvatar(user);
        res.redirect('/compte/avatar?m=avatar_retire');
    }));

    // ---- Signature

    const boutons = [['b', '<b>G</b>', 'Gras'], ['i', '<i>I</i>', 'Italique'], ['u', '<u>S</u>', 'Souligné'], ['s', '<s>B</s>', 'Barré'],
        ['left', 'Gauche'], ['center', 'Centre'], ['right', 'Droite'], ['size=150', 'Grand'], ['size=85', 'Petit'], ['url=https://', 'Lien'], ['quote', 'Citation']];

    page('/compte/signature', 'Changer de signature', 'signature', (user) => `
        <p>Ta signature s'affiche sur ton profil public.</p>
        <form method="post" action="/compte/signature">
            <div class="outils-texte">${boutons.map(([balise, texte, titre]) => `<button type="button" data-balise="${balise}"${titre ? ` title="${titre}"` : ''}>${texte}</button>`).join('')}
                <input type="color" id="couleur-texte" value="#f50085" title="Couleur du texte" aria-label="Couleur du texte"></div>
            <textarea name="signature" id="signature" rows="8" maxlength="${MAX_SIGNATURE}" aria-label="Signature">${escapeHtml(user.signature)}</textarea>
            <div class="choix-smileys">${codesSmileys.map((code) => `<button type="button" data-smiley="${escapeHtml(code)}">${imageSmiley(code)}</button>`).join('')}</div>
            <button class="bouton bleu">Enregistrer</button>
        </form>
        ${user.signature ? `<h3>Aperçu</h3><div class="signature">${bbcode(user.signature)}</div>` : ''}
        <script src="/signature.js"></script>`);

    app.post('/compte/signature', connecte((req, res, user) => {
        // le navigateur compte un retour a la ligne pour un caractere, mais en envoie deux
        const signature = typeof req.body.signature == 'string' ? req.body.signature.replace(/\r\n/g, '\n').trim() : '';
        if (signature.length > MAX_SIGNATURE) return res.redirect('/compte/signature?m=signature_longue');
        db.prepare('UPDATE users SET signature = ? WHERE ID = ?').run(signature || null, user.ID);
        res.redirect('/compte/signature?m=signature');
    }));

    // ---- Statut

    page('/compte/statut', 'Changer mon statut', 'statut', (user) => {
        const suivant = lireStatuts(db)[user.statuts.length];
        return `<p>Voici tous les statuts que tu as débloqués en gagnant de l'expérience.</p>
        <form method="post" action="/compte/statut">
            <label>Statut <select name="statut">
                <option value="">Automatique</option>
                ${user.statuts.map(([xp, nom]) => `<option value="${xp}"${xp === user.statutChoisi ? ' selected' : ''}>${escapeHtml(nom)}</option>`).join('')}
            </select></label>
            <button class="bouton bleu">Enregistrer</button>
        </form>
        ${suivant ? `<p>Prochain statut : <strong>${escapeHtml(suivant[1])}</strong>, à ${suivant[0].toLocaleString('fr-FR')} XP.</p>` : ''}`;
    });

    app.post('/compte/statut', connecte((req, res, user) => {
        const choix = req.body.statut ? Number(req.body.statut) : null;
        if (choix !== null && !user.statuts.some(([xp]) => xp === choix)) return res.redirect('/compte/statut?m=statut_refuse');
        db.prepare('INSERT INTO site_profils (uid, statut) VALUES (?, ?) ON CONFLICT (uid) DO UPDATE SET statut = excluded.statut').run(user.ID, choix);
        res.redirect('/compte/statut?m=statut');
    }));

    // ---- Tags

    page('/compte/tags', 'Changer mes tags', 'tags', (user) => `
        <p>Quelques mots qui te décrivent, affichés sur ton profil.</p>
        <form method="post" action="/compte/tags">
            <label>Nouveau tag <input name="tag" minlength="3" maxlength="20" required><small>3 à 20 caractères</small></label>
            <button class="bouton bleu">Ajouter</button>
        </form>
        <div class="tags">${user.tags.map((tag) => `<form method="post" action="/compte/tags/retirer">
            <input type="hidden" name="tag" value="${escapeHtml(tag.nom)}">
            <span class="tag" style="background:${tag.couleur}">${escapeHtml(tag.nom)} <button title="Supprimer ce tag" aria-label="Supprimer le tag ${escapeHtml(tag.nom)}">&times;</button></span></form>`).join('')}</div>`);

    app.post('/compte/tags', connecte((req, res, user) => {
        const tag = typeof req.body.tag == 'string' ? req.body.tag.trim().replace(/\s+/g, ' ') : '';
        if (tag.length < 3 || tag.length > 20) return res.redirect('/compte/tags?m=tag_format');
        if (user.tags.length >= MAX_TAGS) return res.redirect('/compte/tags?m=tag_max');
        db.prepare('INSERT OR IGNORE INTO site_tags (uid, nom, couleur) VALUES (?, ?, ?)').run(user.ID, tag, COULEURS_TAGS[crypto.randomInt(COULEURS_TAGS.length)]);
        res.redirect('/compte/tags?m=tag');
    }));

    app.post('/compte/tags/retirer', connecte((req, res, user) => {
        db.prepare('DELETE FROM site_tags WHERE uid = ? AND nom = ?').run(user.ID, String(req.body.tag));
        res.redirect('/compte/tags?m=tag');
    }));

    // ---- Moderation, depuis le profil public

    const moderations = {
        signature: ['Signature supprimée', (membre) => db.prepare('UPDATE users SET signature = NULL WHERE ID = ?').run(membre.ID)],
        avatar: ['Avatar supprimé', retirerAvatar],
        tags: ['Tags supprimés', (membre) => db.prepare('DELETE FROM site_tags WHERE uid = ?').run(membre.ID)],
        site: ['Lien du site supprimé', (membre) => db.prepare("UPDATE site_profils SET site_web = '' WHERE uid = ?").run(membre.ID)]
    };

    app.post('/admin/moderer', connecte((req, res, user) => {
        const membre = db.prepare('SELECT ID, grade, avatar_image FROM users WHERE ID = ?').get(Number(req.body.uid) || 0);
        const action = Object.hasOwn(moderations, String(req.body.action)) && moderations[req.body.action];
        if (!membre || !action || !peutModerer(user, membre)) return res.status(403).send('Action refusée.');
        action[1](membre);
        addCasier(membre.ID, 'INFO', action[0] + ' (site)', user.pseudo);
        res.redirect(`/site/membres.php?p=${membre.ID}&m=modere`);
    }));
}

const peutModerer = (user, membre) => !!user && user.grade >= GRADE_MODERATION && user.grade > membre.grade;

module.exports = {
    setupProfil, preparerTables, completer, peutModerer, bbcode, drapeau, lireMessage, escapeHtml,
    enregistrerImage, supprimerImage, urlEnvoi, recevoirImage, formulaireImage, GENRES, PAYS, GRADE_MODERATION, XP_LOGIN
};
