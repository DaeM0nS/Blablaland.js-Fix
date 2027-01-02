/*
 * Amis et liste noire, communs au jeu et au site.
 *
 * Le jeu envoie ses demandes a /scripts/chat/contactManager.php, puis le serveur previent les
 * joueurs connectes : message 2/5 demande, 2/6 et 2/9 liste noire, 2/7 et 2/8 ami ajoute ou retire.
 */
const { escapeHtml, urlEnvoi } = require('./profil.js');
const SocketMessage = require('./blablaland/client/SocketMessage.js');
const GlobalProperties = require('./blablaland/bbl/GlobalProperties.js');

const MAX = 40; // taille d'une liste d'amis ou d'une liste noire
const MAX_DEMANDES = 40; // demandes en attente envoyees par un joueur
const DEMANDE = 5, NOIRE_AJOUT = 6, AMI_AJOUT = 7, AMI_RETRAIT = 8, NOIRE_RETRAIT = 9;

// Reponses, avec le code d'erreur que le jeu connait
const MESSAGES = {
    DEMANDE: ['succes', 'Ta demande d\'ami est envoyée.'],
    ACCEPT: ['succes', 'Vous êtes maintenant amis !'],
    RETIRE: ['succes', 'Ce blabla ne fait plus partie de ta liste d\'amis.'],
    REFUSE: ['succes', 'La demande est refusée.'],
    ANNULE: ['succes', 'Ta demande est annulée.'],
    BLOQUE: ['succes', 'Ce blabla est dans ta liste noire : tu ne verras plus ses messages en jeu.'],
    DEBLOQUE: ['succes', 'Ce blabla n\'est plus dans ta liste noire.'],
    SELF_INVIT: ['erreur', 'Impossible de s\'inviter soi-même !'],
    SELF_BLACKLIST: ['erreur', 'Impossible de te mettre toi-même en liste noire !'],
    FROM_LIST_FULL: ['erreur', `Impossible, ta liste d'amis est pleine (${MAX} maximum).`],
    TARGET_LIST_FULL: ['erreur', 'Impossible, sa liste d\'amis est pleine.'],
    BLACK_LISTED: ['erreur', 'Impossible, tu es dans la liste noire de ce blabla.'],
    ALREADY_BLACK_LISTED: ['erreur', 'Ce blabla est déjà dans ta liste noire.'],
    BLACK_LIST_FULL: ['erreur', `Impossible, ta liste noire est pleine (${MAX} maximum).`],
    PENDING: ['erreur', 'Tu as déjà fait cette demande. Attends que ce blabla réponde.'],
    TOO_MANY: ['erreur', 'Tu as trop de demandes en attente. Annules-en pour pouvoir en envoyer d\'autres.'],
    FRIEND_LISTED: ['erreur', 'Ce blabla est déjà dans ta liste d\'amis.'],
    UNKNOWN: ['erreur', 'Ce blabla n\'existe pas, ou ne t\'a pas fait de demande.']
};

/**
 * @param db base de donnees (better-sqlite3)
 * @param clients donne les joueurs et consoles de tous les univers
 * @param suivi suivi de joueurs, qui dit au jeu si un ami est connecte
 */
function setupAmis(app, { db, clients, suivi }) {
    db.exec(`
        CREATE TABLE IF NOT EXISTS amis (id INTEGER PRIMARY KEY, de INTEGER NOT NULL, vers INTEGER NOT NULL, accepte INTEGER NOT NULL DEFAULT 0, date INTEGER NOT NULL, UNIQUE (de, vers));
        CREATE INDEX IF NOT EXISTS amis_vers ON amis (vers);
        CREATE TABLE IF NOT EXISTS liste_noire (uid INTEGER NOT NULL, cible INTEGER NOT NULL, PRIMARY KEY (uid, cible));
    `);
    const CHAMPS = 'users.ID AS uid, users.pseudo, users.online_chat AS enLigne, users.avatar_image AS avatar';
    const lireAmis = db.prepare(`SELECT ${CHAMPS} FROM amis JOIN users ON users.ID = CASE amis.de WHEN @uid THEN amis.vers ELSE amis.de END
        WHERE amis.accepte = 1 AND (amis.de = @uid OR amis.vers = @uid) ORDER BY users.online_chat DESC, users.pseudo COLLATE NOCASE`);
    const lireRecues = db.prepare(`SELECT ${CHAMPS}, amis.date FROM amis JOIN users ON users.ID = amis.de WHERE amis.accepte = 0 AND amis.vers = ? ORDER BY amis.date DESC`);
    const lireEnvoyees = db.prepare(`SELECT ${CHAMPS}, amis.date FROM amis JOIN users ON users.ID = amis.vers WHERE amis.accepte = 0 AND amis.de = ? ORDER BY amis.date DESC`);
    const lireNoire = db.prepare(`SELECT ${CHAMPS} FROM liste_noire JOIN users ON users.ID = liste_noire.cible WHERE liste_noire.uid = ? ORDER BY users.pseudo COLLATE NOCASE`);
    const lireLien = db.prepare('SELECT * FROM amis WHERE (de = @a AND vers = @b) OR (de = @b AND vers = @a)');
    const estBloque = db.prepare('SELECT 1 FROM liste_noire WHERE uid = ? AND cible = ?');
    const supprimer = db.prepare('DELETE FROM amis WHERE id = ?');
    const getUser = db.prepare('SELECT ID AS uid, pseudo FROM users WHERE ID = ?');

    const amis = (uid) => lireAmis.all({ uid });
    const lien = (a, b) => lireLien.get({ a, b });
    const sontAmis = (a, b) => !!(lien(a, b) || {}).accepte;
    const aBloque = (uid, cible) => !!estBloque.get(uid, cible);

    const enJeu = (uid) => clients().filter((client) => client.uid == uid && client.connected && !client.isConsole);
    function prevenir(uid, stype, autre) {
        for (const client of enJeu(uid)) {
            const p = new SocketMessage(2, stype);
            p.bitWriteUnsignedInt(GlobalProperties.BIT_USER_ID, autre.uid);
            if (stype != AMI_RETRAIT && stype != NOIRE_RETRAIT) p.bitWriteString(autre.pseudo);
            client.send(p);
        }
    }

    // ---- Actions. Chacune renvoie un code de MESSAGES

    function devenirAmis(demande, moi, autre) {
        if (amis(moi.uid).length >= MAX) return 'FROM_LIST_FULL';
        if (amis(autre.uid).length >= MAX) return 'TARGET_LIST_FULL';
        db.prepare('UPDATE amis SET accepte = 1, date = ? WHERE id = ?').run(maintenant(), demande.id);
        prevenir(moi.uid, AMI_AJOUT, autre);
        prevenir(autre.uid, AMI_AJOUT, moi);
        return 'ACCEPT';
    }
    const maintenant = () => Math.floor(Date.now() / 1000);

    const actions = {
        inviter(moi, autre) {
            if (moi.uid == autre.uid) return 'SELF_INVIT';
            const existant = lien(moi.uid, autre.uid);
            if (existant && existant.accepte) return 'FRIEND_LISTED';
            if (existant && existant.de == moi.uid) return 'PENDING';
            if (aBloque(autre.uid, moi.uid)) return 'BLACK_LISTED';
            // il m'avait deja invite : mon invitation accepte la sienne
            if (existant) return devenirAmis(existant, moi, autre);
            if (amis(moi.uid).length >= MAX) return 'FROM_LIST_FULL';
            if (amis(autre.uid).length >= MAX) return 'TARGET_LIST_FULL';
            if (lireEnvoyees.all(moi.uid).length >= MAX_DEMANDES) return 'TOO_MANY';
            db.prepare('INSERT INTO amis (de, vers, date) VALUES (?, ?, ?)').run(moi.uid, autre.uid, maintenant());
            prevenir(autre.uid, DEMANDE, moi);
            return 'DEMANDE';
        },
        accepter(moi, autre) {
            const demande = lien(moi.uid, autre.uid);
            if (demande && demande.accepte) return 'FRIEND_LISTED';
            if (!demande || demande.vers != moi.uid) return 'UNKNOWN';
            if (aBloque(autre.uid, moi.uid)) return 'BLACK_LISTED';
            return devenirAmis(demande, moi, autre);
        },
        // retire un ami, refuse une demande recue ou annule une demande envoyee
        retirer(moi, autre) {
            const existant = lien(moi.uid, autre.uid);
            if (!existant) return 'UNKNOWN';
            supprimer.run(existant.id);
            if (!existant.accepte) return existant.de == moi.uid ? 'ANNULE' : 'REFUSE';
            for (const [de, vers] of [[moi, autre], [autre, moi]]) {
                prevenir(de.uid, AMI_RETRAIT, vers);
                for (const client of enJeu(de.uid)) suivi.retirer(client, { ip: 0, uid: vers.uid, pid: 0 });
            }
            return 'RETIRE';
        },
        bloquer(moi, autre) {
            if (moi.uid == autre.uid) return 'SELF_BLACKLIST';
            if (aBloque(moi.uid, autre.uid)) return 'ALREADY_BLACK_LISTED';
            if (lireNoire.all(moi.uid).length >= MAX) return 'BLACK_LIST_FULL';
            db.prepare('INSERT INTO liste_noire VALUES (?, ?)').run(moi.uid, autre.uid);
            const demande = lien(moi.uid, autre.uid);
            if (demande && !demande.accepte) supprimer.run(demande.id);
            prevenir(moi.uid, NOIRE_AJOUT, autre);
            return 'BLOQUE';
        },
        debloquer(moi, autre) {
            db.prepare('DELETE FROM liste_noire WHERE uid = ? AND cible = ?').run(moi.uid, autre.uid);
            prevenir(moi.uid, NOIRE_RETRAIT, autre);
            return 'DEBLOQUE';
        }
    };
    const agir = (nom, uid, cible) => {
        const moi = getUser.get(uid), autre = getUser.get(Number(cible) || 0);
        return moi && autre && Object.hasOwn(actions, nom) ? actions[nom](moi, autre) : 'UNKNOWN';
    };

    // ---- Script du jeu

    const ACTIONS_JEU = { 1: 'inviter', 2: 'accepter', 3: 'retirer', 4: 'bloquer', 5: 'debloquer' };
    app.post(['/scripts/chat/contactManager.php', '/scripts//chat/contactManager.php'], (req, res) => {
        const params = new URLSearchParams(typeof req.body.PARAMS == 'string' ? req.body.PARAMS : '');
        const session = params.get('SESSION') || '';
        const user = session.length >= 32 && db.prepare('SELECT ID FROM users WHERE session = ?').get(session);
        let action = ACTIONS_JEU[req.body.ACTION];
        if (!user || !action) return res.send('RES=0');
        if (action == 'accepter' && params.get('ACCEPT') == '0') action = 'retirer';
        let code = agir(action, user.ID, params.get('TARGETID'));
        if (MESSAGES[code][0] == 'succes') return res.send('RES=1');
        if (code == 'ALREADY_BLACK_LISTED') code = 'BLACK_LISTED'; // le jeu n'a qu'un code pour les deux cas
        res.send('RES=0&ERROR=' + code);
    });

    // ---- Dans le jeu

    // Listes envoyees a l'entree en jeu
    function ecrireListes(p, uid) {
        for (const liste of uid ? [amis(uid), lireNoire.all(uid)] : [[], []]) {
            for (const joueur of liste) {
                p.bitWriteBoolean(true);
                p.bitWriteUnsignedInt(GlobalProperties.BIT_USER_ID, joueur.uid);
                p.bitWriteString(joueur.pseudo);
            }
            p.bitWriteBoolean(false);
        }
    }
    // Demandes recues pendant l'absence du joueur
    function rappelerDemandes(client) {
        if (!client.uid) return;
        for (const joueur of lireRecues.all(client.uid)) {
            const p = new SocketMessage(2, DEMANDE);
            p.bitWriteUnsignedInt(GlobalProperties.BIT_USER_ID, joueur.uid);
            p.bitWriteString(joueur.pseudo);
            client.send(p);
        }
    }

    // ---- Site

    function setupSite({ joueur, envoyerCompte, bloc }) {
        const alerte = (code) => typeof code == 'string' && Object.hasOwn(MESSAGES, code) ? `<div class="alerte ${MESSAGES[code][0]}">${MESSAGES[code][1]}</div>` : '';
        const bouton = (action, autre, texte, couleur) => `<form method="post" action="/compte/amis"><input type="hidden" name="uid" value="${autre.uid}">
            <button class="bouton ${couleur}" name="action" value="${action}">${texte}</button></form>`;
        const nom = (autre) => `<a href="/site/membres.php?p=${autre.uid}"><strong>${escapeHtml(autre.pseudo)}</strong></a>`;
        const table = (lignes) => `<table class="liste"><tbody>${lignes.map((cases) => `<tr>${cases.map((contenu) => `<td>${contenu}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
        const le = (date) => 'le ' + new Date(date * 1000).toLocaleDateString('fr-FR');

        app.get('/compte/amis', (req, res) => {
            const user = joueur(req);
            if (!user) return res.redirect('/connexion');
            const liste = amis(user.ID), recues = lireRecues.all(user.ID), envoyees = lireEnvoyees.all(user.ID), noire = lireNoire.all(user.ID);
            envoyerCompte(req, res, user, {
                titre: 'Mes amis', actif: '/compte/amis',
                contenu: alerte(req.query.m)
                    + (recues.length ? bloc('rose', 'equipe', `Demandes reçues (${recues.length})`, table(recues.map((autre) =>
                        [nom(autre), le(autre.date), bouton('accepter', autre, 'Accepter', 'vert') + bouton('retirer', autre, 'Refuser', 'rouge')]))) : '')
                    + bloc('bleu', 'equipe', `Ma liste d'amis (${liste.length}/${MAX})`, (liste.length ? `<div class="amis">${liste.map((autre) => `<div>
                        <img src="${urlEnvoi(autre.avatar) || '/img/avatarbbl.png'}" alt="" width="50" height="50">
                        <div>${nom(autre)}<br>${autre.enLigne ? '<img src="/img/online.gif" alt=""> En ligne' : '<img src="/img/offline.gif" alt=""> Hors ligne'}
                        ${bouton('retirer', autre, 'Supprimer', 'rouge')}</div></div>`).join('')}</div>`
                        : '<p>Ta liste d\'amis est vide. Pour inviter un blabla, clique sur lui dans le jeu, ouvre son profil public, ou tape son pseudo ici :</p>')
                        + `<form class="recherche-ami" method="post" action="/compte/amis"><input name="pseudo" maxlength="20" placeholder="Pseudo" aria-label="Pseudo du blabla à inviter" required>
                            <button class="bouton bleu" name="action" value="inviter">Inviter</button></form>`)
                    + (envoyees.length ? bloc('bleu', 'equipe', `Demandes envoyées (${envoyees.length})`, table(envoyees.map((autre) =>
                        [nom(autre), le(autre.date), bouton('retirer', autre, 'Annuler', 'rouge')]))) : '')
                    + (noire.length ? bloc('bleu', 'equipe', `Ma liste noire (${noire.length}/${MAX})`, table(noire.map((autre) =>
                        [nom(autre), bouton('debloquer', autre, 'Retirer', 'vert')]))) : '')
            });
        });

        app.post('/compte/amis', (req, res) => {
            const user = joueur(req);
            if (!user) return res.redirect('/connexion');
            let { uid, action, pseudo, profil } = req.body;
            if (typeof pseudo == 'string') uid = (db.prepare('SELECT ID FROM users WHERE pseudo = ? COLLATE NOCASE').get(pseudo.trim()) || {}).ID;
            const code = agir(action, user.ID, uid);
            res.redirect(profil && Number(uid) ? `/site/membres.php?p=${Number(uid)}&ami=${code}` : '/compte/amis?m=' + code);
        });
    }

    // Boutons du profil public d'un membre
    function surProfil(user, membre, code) {
        if (!user || user.ID == membre.ID) return '';
        const existant = lien(user.ID, membre.ID);
        const bouton = (action, texte, couleur) => `<button class="bouton ${couleur}" name="action" value="${action}">${texte}</button>`;
        const boutons = !existant ? bouton('inviter', 'Inviter dans ma liste d\'amis', 'vert')
            : existant.accepte ? bouton('retirer', 'Retirer de mes amis', 'rouge')
                : existant.de == user.ID ? '<em>Demande d\'ami envoyée.</em> ' + bouton('retirer', 'Annuler', 'rouge')
                    : '<em>Ce blabla veut être ton ami.</em> ' + bouton('accepter', 'Accepter', 'vert') + bouton('retirer', 'Refuser', 'rouge');
        return (typeof code == 'string' && Object.hasOwn(MESSAGES, code) ? `<div class="alerte ${MESSAGES[code][0]}">${MESSAGES[code][1]}</div>` : '')
            + `<form class="admin" method="post" action="/compte/amis"><input type="hidden" name="uid" value="${membre.ID}"><input type="hidden" name="profil" value="1">
            ${boutons} ${aBloque(user.ID, membre.ID) ? bouton('debloquer', 'Retirer de ma liste noire', 'bleu') : bouton('bloquer', 'Mettre en liste noire', 'bleu')}</form>`;
    }

    return {
        setupSite, surProfil, ecrireListes, rappelerDemandes, sontAmis, aBloque,
        compter(uid) {
            const liste = amis(uid);
            return { total: liste.length, enLigne: liste.filter((autre) => autre.enLigne).length, demandes: lireRecues.all(uid).length };
        }
    };
}

module.exports = setupAmis;
