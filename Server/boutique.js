/*
 * Achats en Blabillons (skins et packs de smileys), marchands du jeu et sac du joueur.
 *
 * Les prix de depart sont dans prix.json et viennent de https://github.com/blablalandeu/site.
 * Ceux des skins sont copies une seule fois dans la colonne montant de la table skins : on peut
 * ensuite les changer en base.
 *
 * Le sac (table objets) compte tout ce que le joueur a achete ou gagne. Les comptes crees avant la
 * vente des pouvoirs gardent en illimite ceux qu'ils avaient (table pouvoirs_illimites), et
 * "pouvoirsIllimites" dans config.json les donne a tout le monde. Le catalogue est dans pouvoirs.json.
 */
const fs = require('fs');
const path = require('path');
const SocketMessage = require('./blablaland/client/SocketMessage.js');

const PRIX = JSON.parse(fs.readFileSync(path.join(__dirname, 'prix.json')));
const { pouvoirs: CATALOGUE, skins: POUVOIRS_DES_SKINS } = JSON.parse(fs.readFileSync(path.join(__dirname, 'pouvoirs.json')));
const SKINS_AJOUTES = [139, 226, 232, 239, 283, 387, 391, 392, 553, 554, 555, 574, 575, 595, 596, 603, 635]; // caches jusque-la
const PACKS_OFFERTS = [0, 1, 2]; // le jeu les donne lui-meme a tout le monde

// Objets comptes : numero -> [fichier d'effet, genre, numero dans l'inventaire du jeu]. Genre : 1 monture, 2 blibli, 5 objet
const OBJETS = {
    245: [37, 5, 10245], 252: [37, 5, 10252], 254: [37, 1, 11584], 255: [37, 5, 10255], 257: [37, 1, 11586], 258: [37, 1, 11587],
    304: [46, 2, 10304], 305: [46, 5, 10305], 307: [46, 5, 10307], 308: [46, 5, 10308], 309: [46, 5, 10309], 310: [46, 5, 10310], 311: [46, 5, 10311], 342: [46, 5, 10342]
};
for (const [id, { jeu }] of Object.entries(CATALOGUE)) OBJETS[id] = jeu; // null : l'objet n'a pas d'icone dans le jeu
const MONTURES_MINE = [254, 257, 258];
const LOTERIE = { 240: 139, 241: 239, 242: 387, 317: 569 }; // billet -> skin a gagner
const UNIQUES = [342]; // articles des marchands qu'on n'achete qu'une fois

/**
 * @param db base de donnees (better-sqlite3)
 * @param clients donne les joueurs de tous les univers
 * @param payer change l'argent d'un compte, en base et en jeu
 * @param toutIllimite les pouvoirs sont illimites pour tout le monde
 */
function setupBoutique(app, { db, clients, payer, toutIllimite, packsSmileys }) {
    db.exec(`
        CREATE TABLE IF NOT EXISTS packs_smileys (uid INTEGER NOT NULL, pack INTEGER NOT NULL, PRIMARY KEY (uid, pack));
        CREATE TABLE IF NOT EXISTS objets (uid INTEGER NOT NULL, objet INTEGER NOT NULL, nombre INTEGER NOT NULL, PRIMARY KEY (uid, objet));
        CREATE TABLE IF NOT EXISTS pouvoirs_illimites (uid INTEGER PRIMARY KEY);
    `);
    // Une seule fois : prix des skins, et les comptes d'avant la boutique gardent ce qu'ils avaient deja
    if (!db.prepare("SELECT 1 FROM console_reglages WHERE cle = 'BOUTIQUE_REMPLIE'").get()) db.transaction(() => {
        const changer = db.prepare('UPDATE skins SET montant = ? WHERE id = ?');
        for (const [id, prix] of Object.entries(PRIX.skins)) changer.run(prix, id);
        for (const { ID } of db.prepare('SELECT ID FROM users').all()) {
            for (const pack of packsSmileys) db.prepare('INSERT OR IGNORE INTO packs_smileys VALUES (?, ?)').run(ID, pack);
            for (const objet of MONTURES_MINE) db.prepare('INSERT OR IGNORE INTO objets VALUES (?, ?, 1)').run(ID, objet);
        }
        db.prepare("INSERT INTO console_reglages VALUES ('BOUTIQUE_REMPLIE', 1)").run();
    })();
    if (!db.prepare("SELECT 1 FROM console_reglages WHERE cle = 'POUVOIRS_VENDUS'").get()) db.transaction(() => {
        for (const id of SKINS_AJOUTES) db.prepare('UPDATE skins SET disponible = 1, montant = ? WHERE id = ?').run(PRIX.skins[id], id);
        db.prepare('INSERT OR IGNORE INTO pouvoirs_illimites SELECT ID FROM users').run();
        db.prepare("INSERT INTO console_reglages VALUES ('POUVOIRS_VENDUS', 1)").run();
    })();

    const joueurs = (uid) => clients().filter((client) => client.uid == uid && !client.isConsole);

    // Retire de l'argent. false si le joueur n'en a pas assez
    function depenser(uid, montant) {
        const { bbl } = db.prepare('SELECT bbl FROM users WHERE ID = ?').get(uid) || { bbl: 0 };
        if (bbl < montant) return false;
        if (montant) payer(uid, -montant);
        return true;
    }
    // Le jeu relit l'argent du joueur
    const actualiser = (uid) => joueurs(uid).forEach((client) => client.send(new SocketMessage(2, 13)));

    // ---- Sac du joueur

    const nombre = (uid, objet) => (db.prepare('SELECT nombre FROM objets WHERE uid = ? AND objet = ?').get(uid, objet) || { nombre: 0 }).nombre;
    const ancien = (uid) => toutIllimite || !!db.prepare('SELECT 1 FROM pouvoirs_illimites WHERE uid = ?').get(uid);
    // Un pouvoir que le compte n'a pas besoin d'acheter
    const illimite = (uid, objet) => !!CATALOGUE[objet] && !CATALOGUE[objet].nouveau && ancien(uid);
    const connus = new WeakMap(); // joueur -> objets que son jeu a deja recus
    const donnees = {}; // objet -> donnees jointes pour un joueur (objets.js)
    const description = (objet, quantite, uid) => ({
        id: OBJETS[objet][2], fxFileId: OBJETS[objet][0], objectId: objet,
        count: quantite, expire: 0, visibility: 5, genre: OBJETS[objet][1],
        data: donnees[objet] ? donnees[objet](uid) : new SocketMessage()
    });
    function ajouter(uid, objet, quantite) {
        if (!uid || !quantite) return;
        const apres = Math.max(0, nombre(uid, objet) + quantite);
        db.prepare('INSERT INTO objets VALUES (?, ?, ?) ON CONFLICT (uid, objet) DO UPDATE SET nombre = excluded.nombre').run(uid, objet, apres);
        montrer(uid, objet);
    }
    // Envoie au joueur le nombre et les donnees d'un objet
    function montrer(uid, objet) {
        if (!OBJETS[objet]) return; // les dechets de la mine ne se voient que dans le sac a pioche
        if (illimite(uid, objet)) return; // il n'en voit pas le nombre
        for (const client of joueurs(uid)) {
            if (!connus.has(client)) continue; // il n'a pas encore recu son sac
            const p = new SocketMessage(2, 12);
            client.userObjectEvent(p, { type: connus.get(client).has(Number(objet)) ? 1 : 0, ...description(objet, nombre(uid, objet), uid) });
            connus.get(client).add(Number(objet));
            p.bitWriteBoolean(false);
            client.send(p);
        }
    }
    function retirer(uid, objet, quantite) {
        if (nombre(uid, objet) < quantite) return false;
        ajouter(uid, objet, -quantite);
        return true;
    }
    // Objets du sac, envoyes au joueur qui arrive
    function ecrireObjets(client, packet) {
        const vus = new Set();
        connus.set(client, vus);
        for (const { objet, nombre } of db.prepare('SELECT objet, nombre FROM objets WHERE uid = ? AND nombre > 0').all(client.uid)) {
            if (!OBJETS[objet] || illimite(client.uid, objet)) continue;
            client.userObjectEvent(packet, { type: 0, ...description(objet, nombre, client.uid) });
            vus.add(objet);
        }
    }

    // ---- Packs de smileys

    const packs = (uid) => uid ? db.prepare('SELECT pack FROM packs_smileys WHERE uid = ? ORDER BY pack').all(uid).map(({ pack }) => pack).filter((pack) => packsSmileys.includes(pack)) : [];
    const possedePack = (uid, pack) => PACKS_OFFERTS.includes(pack) || packs(uid).includes(pack);
    const packsVendus = Object.entries(PRIX.smileys).map(([id, pack]) => ({ id: Number(id), ...pack }))
        .filter(({ id }) => PACKS_OFFERTS.includes(id) || packsSmileys.includes(id));

    const acheterPack = db.transaction((uid, id) => {
        const pack = packsVendus.find((pack) => pack.id == id);
        if (!pack) return 'inconnu';
        if (possedePack(uid, pack.id)) return 'deja';
        if (!depenser(uid, pack.prix)) return 'argent';
        db.prepare('INSERT INTO packs_smileys VALUES (?, ?)').run(uid, pack.id);
        for (const client of joueurs(uid)) {
            const p = new SocketMessage(2, 14);
            client.userSmileyEvent(p);
            client.send(p);
        }
        return 'pack';
    });

    // ---- Skins

    const possedeSkin = (login, id) => !!db.prepare('SELECT 1 FROM skin WHERE login = ? AND skinid = ?').get(login, id);
    // Donne un skin et ceux offerts avec lui
    function donnerSkin(login, id) {
        for (const numero of [id, ...(PRIX.cadeaux[id] || [])]) {
            if (possedeSkin(login, numero)) continue;
            db.prepare('INSERT INTO skin (skinid, login, color, fav) SELECT id, ?, color, 0 FROM skins WHERE id = ?').run(login, numero);
        }
    }
    const pouvoirsDuSkin = (id) => POUVOIRS_DES_SKINS[id] || [];
    const acheterSkin = db.transaction((user, skin) => {
        if (possedeSkin(user.login, skin.id)) return 'deja';
        if (!depenser(user.ID, skin.montant)) return 'argent';
        donnerSkin(user.login, skin.id);
        for (const [objet, quantite] of pouvoirsDuSkin(skin.id)) ajouter(user.ID, objet, quantite);
        return 'skin';
    });
    const cadeaux = (id) => (PRIX.cadeaux[id] || []).map((numero) => db.prepare('SELECT id, name FROM skins WHERE id = ?').get(numero)).filter(Boolean);

    // ---- Marchands du jeu

    const variables = (values) => Object.entries(values).map(([cle, valeur]) => cle + '=' + encodeURIComponent(valeur)).join('&');
    const getUser = (session) => typeof session == 'string' && session.length >= 32 && db.prepare('SELECT ID, login FROM users WHERE session = ?').get(session);
    // "3_7" est le pack de smileys 7, "245" l'objet 245
    function article(numero) {
        const [, pack, id] = /^(3_)?(\d+)$/.exec(numero) || [];
        if (pack) return packsVendus.find((pack) => pack.id == id);
        if (Object.hasOwn(CATALOGUE, id)) return { nom: CATALOGUE[id].nom, prix: prixUnite(id) };
        return Object.hasOwn(PRIX.objets, id) ? PRIX.objets[id] : null;
    }
    // Les marchands vendent a l'unite ce que le site vend par lot, sauf le temps
    const unite = (id) => CATALOGUE[id] && CATALOGUE[id].type == 'temps' ? CATALOGUE[id].lot : 1;
    const prixUnite = (id) => Math.ceil(CATALOGUE[id].prix * unite(id) / CATALOGUE[id].lot);
    const estUnique = (id) => UNIQUES.includes(id) || !!CATALOGUE[id] && CATALOGUE[id].type == 'unique';

    app.get('/scripts/chat/pricesInfos.php', (req, res) => {
        const ids = Array.from({ length: Math.min(50, Number(req.query.NB) || 0) }, (_, i) => String(req.query['ID_' + i]));
        const articles = ids.map(article);
        if (!ids.length || !articles.every(Boolean)) return res.send('RESULT=0');
        const reponse = { RESULT: 1, NB: ids.length };
        ids.forEach((id, i) => Object.assign(reponse, { ['ID_' + i]: id, ['COST_' + i]: articles[i].prix, ['NAME_' + i]: articles[i].nom }));
        res.send(variables(reponse));
    });

    const acheterObjet = db.transaction((uid, objet, quantite) => {
        const vendu = Object.hasOwn(CATALOGUE, objet) && (CATALOGUE[objet].jeton || CATALOGUE[objet].vendu === false) ? null : article(objet);
        if (!vendu || illimite(uid, objet)) return false;
        if (estUnique(objet) && (quantite != 1 || nombre(uid, objet))) return false;
        if (!depenser(uid, vendu.prix * quantite)) return false;
        ajouter(uid, objet, quantite * unite(objet));
        return true;
    });
    app.get('/scripts/chat/achatsWrapper.php', (req, res) => {
        const billet = LOTERIE[req.query.oID];
        const user = getUser(req.query.session), numero = Number(req.query.oID), quantite = Number(req.query.oNb);
        if (!user || !Number.isInteger(numero) || !Number.isInteger(quantite) || quantite < 1 || quantite > 1000) return res.send('RESULT=0');
        const pack = req.query.type == 3;
        if (!pack && billet && possedeSkin(user.login, billet)) return res.send('RESULT=2'); // il a deja le skin de cette loterie
        if (!pack && illimite(user.ID, numero)) for (const client of joueurs(user.ID)) client.sendMsg('Tu as déjà ce pouvoir en illimité. Tu n\'as rien payé.');
        if (!(pack ? acheterPack(user.ID, numero) == 'pack' : acheterObjet(user.ID, numero, quantite))) return res.send('RESULT=0');
        res.send(variables({ RESULT: 1, OID: numero, ONB: pack ? 1 : quantite, TYPE: pack ? 3 : 2 }));
    });

    return {
        depenser, actualiser,
        sac: { nombre, ajouter, retirer, illimite, ancien, montrer, donnees, ecrire: ecrireObjets },
        packs, packsVendus, possedePack, acheterPack,
        acheterSkin, donnerSkin, possedeSkin, cadeaux, pouvoirsDuSkin, CATALOGUE, LOTERIE
    };
}

module.exports = setupBoutique;
