/*
 * Mini-monstres : bliblis a elever, vendus par Agh'ruda Ghast dans la Cabane (carte 483).
 *
 * Un monstre est petit, puis moyen, puis grand. Il grandit quand on le nourrit, et la nourriture
 * qu'il a le plus mangee etant petit decide de son espece.
 */
const SocketMessage = require('./blablaland/client/SocketMessage.js');
const GlobalProperties = require('./blablaland/bbl/GlobalProperties.js');

const FX = 50; // fichier d'effet des monstres
const NOM = 'MINI-MONSTRE';
const PETIT = 361, GRAND = 362; // numero de l'objet quand il est petit, puis apres
const NOURRITURES = [363, 364, 365];
const REPAS = 10; // repas pour grandir d'une taille
const TAILLE_MAX = 2;
const REMBOURSEMENT = 333; // BBL rendus quand on relache un monstre, annonces par le jeu
const DEPART_ID = 1000000; // les objets du joueur au dela de ce numero sont ses monstres
const DEPART_SID = 50000; // numero de l'effet, sur 16 bits
const ACTIFS_MAX = 3;

const ARTICLES = {
    361: { nom: 'Mini-monstre', prix: 666 },
    363: { nom: 'Compotée de vers', prix: 10 },
    364: { nom: 'Pomme pourrie', prix: 10 },
    365: { nom: 'Brochette de fourmis', prix: 10 }
};

const estMonstre = (objectId) => objectId >= DEPART_ID;

/**
 * @param db base de donnees (better-sqlite3)
 * @param clients donne les joueurs de tous les univers
 */
function setupMonstres(app, db, clients) {
    db.exec(`
        CREATE TABLE IF NOT EXISTS monstres (id INTEGER PRIMARY KEY AUTOINCREMENT, uid INTEGER NOT NULL, nom TEXT NOT NULL DEFAULT '${NOM}', espece INTEGER NOT NULL DEFAULT 0, taille INTEGER NOT NULL DEFAULT 0, repas0 INTEGER NOT NULL DEFAULT 0, repas1 INTEGER NOT NULL DEFAULT 0, repas2 INTEGER NOT NULL DEFAULT 0, renomme INTEGER NOT NULL DEFAULT 0);
        CREATE INDEX IF NOT EXISTS monstres_uid ON monstres (uid);
        CREATE TABLE IF NOT EXISTS monstres_nourriture (uid INTEGER NOT NULL, type INTEGER NOT NULL, nombre INTEGER NOT NULL, PRIMARY KEY (uid, type));
    `);
    const now = () => Math.floor(Date.now() / 1000);
    const joueurs = (uid) => clients().filter((client) => client.uid == uid && !client.isConsole);
    const duJoueur = (uid, id) => db.prepare('SELECT * FROM monstres WHERE id = ? AND uid = ?').get(id, uid);
    const nourriture = (uid) => NOURRITURES.map((_, type) => {
        const row = db.prepare('SELECT nombre FROM monstres_nourriture WHERE uid = ? AND type = ?').get(uid, type);
        return row ? row.nombre : 0;
    });
    const ajouterNourriture = (uid, type, nombre) => db.prepare('INSERT INTO monstres_nourriture VALUES (?, ?, ?) ON CONFLICT (uid, type) DO UPDATE SET nombre = nombre + excluded.nombre').run(uid, type, nombre);

    // Change l'argent d'un compte, en base et chez le joueur connecte
    function payer(uid, montant) {
        db.prepare('UPDATE users SET bbl = bbl + ? WHERE ID = ?').run(montant, uid);
        for (const client of joueurs(uid)) client.bbl += montant;
    }

    // Description lue par le jeu : suite de (code, taille en octets, valeur), terminee par 0
    function description(monstre) {
        const p = new SocketMessage();
        const ajouter = (code, ...octets) => [code, octets.length, ...octets].forEach((octet) => p.bitWriteUnsignedInt(8, octet));
        ajouter(1, monstre.espece);
        ajouter(2, monstre.taille);
        [monstre.repas0, monstre.repas1, monstre.repas2].forEach((repas, type) => ajouter(4, type, Math.min(100, repas * 100 / REPAS)));
        p.bitWriteUnsignedInt(8, 5);
        p.bitWriteUnsignedInt(8, monstre.nom.length + 2);
        p.bitWriteString(monstre.nom);
        ajouter(0);
        return p;
    }
    const objet = (monstre) => ({
        type: 0, id: DEPART_ID + monstre.id, fxFileId: FX, objectId: monstre.taille ? GRAND : PETIT,
        count: 1, expire: 0, visibility: 5, genre: 2, data: description(monstre)
    });

    const sid = (monstre) => DEPART_SID + monstre.id % 10000;
    const estActif = (client, monstre) => !!client.fxUser[sid(monstre)];
    function montrer(client, monstre, actif) {
        if (actif == estActif(client, monstre)) return;
        if (actif && Object.keys(client.fxUser).filter((cle) => cle >= DEPART_SID && cle < DEPART_SID + 10000).length >= ACTIFS_MAX) return client.sendMsg('Tu as trop de monstres activés !');
        const p = new SocketMessage();
        p.bitWriteUnsignedInt(32, DEPART_ID + monstre.id);
        p.bitWriteBinaryData(description(monstre));
        const effet = client.writeUserFXChange(sid(monstre), {
            loc17: true, id: 6, sid: sid(monstre), active: actif,
            data: [FX, monstre.taille ? GRAND : PETIT, p], close: 1, map: true
        });
        if (actif) client.fxUser[sid(monstre)] = [...effet, 0];
        else delete client.fxUser[sid(monstre)];
    }

    // Clic sur l'icone d'un monstre. action : 0 change son etat, 1 l'active, 2 le desactive
    function utiliser(client, objectId, action) {
        const monstre = client.uid && duJoueur(client.uid, objectId - DEPART_ID);
        if (monstre) montrer(client, monstre, action == 0 ? !estActif(client, monstre) : action == 1);
    }

    // Demandes de la fenetre "Gerer le blibli"
    const gerer = db.transaction((client, message) => {
        const id = message.bitReadUnsignedInt(32) - DEPART_ID, action = message.bitReadUnsignedInt(8);
        const reponse = client.repondre(message.bitReadUnsignedInt(GlobalProperties.BIT_CHANNEL_ID), action);
        const monstre = client.uid && duJoueur(client.uid, id);
        if (!monstre) return;
        if (action == 1) {
            for (const nombre of nourriture(client.uid)) {
                reponse.bitWriteBoolean(true);
                reponse.bitWriteUnsignedInt(16, Math.min(nombre, 65535));
            }
            reponse.bitWriteBoolean(false);
        } else if (action == 2) {
            const type = message.bitReadUnsignedInt(8), reste = nourriture(client.uid)[type];
            const erreur = !reste ? 1 : monstre.taille >= TAILLE_MAX ? 3 : 0;
            reponse.bitWriteUnsignedInt(8, erreur);
            if (!erreur) {
                ajouterNourriture(client.uid, type, -1);
                monstre['repas' + type]++;
                const repas = [monstre.repas0, monstre.repas1, monstre.repas2];
                const grandit = repas[0] + repas[1] + repas[2] >= REPAS;
                if (grandit) {
                    if (!monstre.taille) monstre.espece = repas.indexOf(Math.max(...repas));
                    monstre.taille++;
                    monstre.repas0 = monstre.repas1 = monstre.repas2 = 0;
                }
                db.prepare('UPDATE monstres SET espece = @espece, taille = @taille, repas0 = @repas0, repas1 = @repas1, repas2 = @repas2 WHERE id = @id').run(monstre);
                reponse.bitWriteBoolean(grandit);
                reponse.bitWriteUnsignedInt(8, type);
                reponse.bitWriteUnsignedInt(16, Math.min(reste - 1, 65535));
                reponse.bitWriteBinaryData(description(monstre));
            }
        } else if (action == 3) {
            const nom = message.bitReadString();
            const valide = /^[A-Za-z0-9-]{1,20}$/.test(nom) && client.filtrerInsultes(nom, 2) == nom;
            reponse.bitWriteUnsignedInt(8, valide ? 0 : 1);
            if (valide) {
                monstre.nom = nom;
                db.prepare('UPDATE monstres SET nom = ?, renomme = ? WHERE id = ?').run(nom, now(), id);
                reponse.bitWriteBinaryData(description(monstre));
            }
        } else if (action == 4) {
            db.prepare('DELETE FROM monstres WHERE id = ?').run(id);
            payer(client.uid, REMBOURSEMENT);
            // la reponse part en premier : c'est la fenetre du monstre, fermee avec lui, qui retire l'icone
            client.send(reponse);
            montrer(client, monstre, false);
            client.send(new SocketMessage(2, 13)); // le jeu relit l'argent du joueur
            return;
        } else return;
        client.send(reponse);
    });

    // --- Console : noms des monstres ---

    const chercher = (pseudo) => db.prepare('SELECT monstres.* FROM monstres JOIN users ON users.ID = monstres.uid WHERE users.pseudo = ? COLLATE NOCASE ORDER BY monstres.id LIMIT 200').all(pseudo);
    // Remet le nom d'origine. Renvoie null si le monstre n'existe pas, sinon s'il etait visible en jeu (il est alors coupe).
    function reinitialiser(uid, id) {
        const monstre = duJoueur(uid, id);
        if (!monstre) return null;
        monstre.nom = NOM;
        db.prepare('UPDATE monstres SET nom = ?, renomme = 0 WHERE id = ?').run(NOM, id);
        let actif = false;
        for (const client of joueurs(uid)) {
            if (estActif(client, monstre)) {
                actif = true;
                montrer(client, monstre, false);
            }
            const p = new SocketMessage(2, 12);
            client.userObjectEvent(p, { ...objet(monstre), type: 1 });
            p.bitWriteBoolean(false);
            client.send(p);
        }
        return actif;
    }

    // --- Boutique du jeu ---

    const variables = (values) => Object.entries(values).map(([cle, valeur]) => cle + '=' + encodeURIComponent(valeur)).join('&');
    const getUser = (session) => typeof session == 'string' && session.length >= 32 && db.prepare('SELECT ID, bbl FROM users WHERE session = ?').get(session);

    app.get('/scripts/chat/pricesInfos.php', (req, res, next) => {
        const ids = Array.from({ length: Math.min(50, Number(req.query.NB) || 0) }, (_, i) => req.query['ID_' + i]);
        // les autres marchands sont dans boutique.js
        if (!ids.length || !ids.every((id) => Object.hasOwn(ARTICLES, id))) return next();
        const reponse = { RESULT: 1, NB: ids.length };
        ids.forEach((id, i) => Object.assign(reponse, { ['ID_' + i]: id, ['COST_' + i]: ARTICLES[id].prix, ['NAME_' + i]: ARTICLES[id].nom }));
        res.send(variables(reponse));
    });

    const acheter = db.transaction((user, article, nombre) => {
        const prix = ARTICLES[article].prix * nombre;
        if (user.bbl < prix) return false;
        if (article == PETIT) {
            // un seul petit a la fois : il faut le faire grandir avant d'en prendre un autre
            if (nombre != 1 || db.prepare('SELECT 1 FROM monstres WHERE uid = ? AND taille = 0').get(user.ID)) return false;
            const { lastInsertRowid } = db.prepare('INSERT INTO monstres (uid) VALUES (?)').run(user.ID);
            const monstre = duJoueur(user.ID, lastInsertRowid);
            for (const client of joueurs(user.ID)) {
                const p = new SocketMessage(2, 12);
                client.userObjectEvent(p, objet(monstre));
                p.bitWriteBoolean(false);
                client.send(p);
            }
        } else ajouterNourriture(user.ID, NOURRITURES.indexOf(article), nombre);
        payer(user.ID, -prix);
        return true;
    });
    app.get('/scripts/chat/achatsWrapper.php', (req, res, next) => {
        if (!Object.hasOwn(ARTICLES, req.query.oID)) return next();
        const user = getUser(req.query.session), article = Number(req.query.oID), nombre = Number(req.query.oNb);
        const permis = user && Object.hasOwn(ARTICLES, article) && Number.isInteger(nombre) && nombre >= 1 && nombre <= 1000;
        if (!permis || !acheter(user, article, nombre)) return res.send('RESULT=0');
        res.send(variables({ RESULT: 1, OID: article, ONB: nombre, TYPE: 2 }));
    });

    return {
        payer,
        utiliser,
        gerer,
        chercher,
        reinitialiser,
        objets: (uid) => uid ? db.prepare('SELECT * FROM monstres WHERE uid = ? ORDER BY id').all(uid).map(objet) : []
    };
}

module.exports = { setupMonstres, estMonstre };
