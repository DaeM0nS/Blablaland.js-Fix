/*
 * Objets du jeu qui n'ont pas de simple effet a allumer : plantes, poisson d'avril, bouteille d'eau,
 * canon, alliances, poele a crepes, chaudron, decorations des maisons, atelier de l'alchimiste.
 *
 * pouvoirs.js verifie avant que le joueur en possede, et en retire un apres un usage qui a marche
 * (client.usage.actif). Les recompenses, les recettes et les coffres sont propres a ce serveur.
 */
const SocketMessage = require('./blablaland/client/SocketMessage.js');
const GlobalProperties = require('./blablaland/bbl/GlobalProperties.js');

const { BIT_USER_ID, BIT_USER_PID, BIT_FX_SID, BIT_CHANNEL_ID } = GlobalProperties;
const heure = () => Number(GlobalProperties.getServerTime()[0]);
const hasard = (min, max) => min + Math.floor(Math.random() * (max - min + 1));

// Objet -> fichier d'effet. petale : ce que rapporte une fleur ; skin : la mauvaise surprise d'une recolte
const PLANTES = {
    182: { fx: 29, petale: 175 }, 183: { fx: 29, petale: 174 }, 184: { fx: 29, petale: 176 },
    102: { fx: 19, skin: 372, bbl: [5, 20] }, 140: { fx: 22, skin: 462, bbl: [5, 20] }, 332: { fx: 48, skin: 652, trefles: [1, 3] },
    269: { fx: 39, carnivore: true }, 287: { fx: 42, bambou: true }
};
const ARROSER = 42; // numero envoye par le jeu pour arroser ou cueillir
const JARDINIERS = [81, 82], MONTURE_ARROSEUSE = 11573;
const PLANTES_MAX = 20; // par carte
const VIE_PLANTE = 3600, POUSSE = 9 * 60; // secondes. Le jeu dessine l'age d'apres l'heure de fin
const CHANCE_RECOLTE = 3; // une sur trois

const POISSON = 29, POISSONS_MAX = 5, DUREE_POISSON = 5 * 60 * 1000;
const BOUTEILLE = 53, SPLASH = 54, SKIN_BOUTEILLE = 306;
const BOOST = 152, SKINS_BOOST = [476, 477, 514, 515], ACTION_BOOST = 8;
const CERF_VOLANT = 74, POTION_CACA = 80, SKIN_CACA = 97, CANON = 92, SKIN_CANON = 356;
const ALLIANCE = 109, LAMPION_BOUGIES = 145, ROSE = 157, CHOCOLAT = 158, BOUEE = 194;
const POELE = 223, SIROP = 280, CREPE = 222, DUREE_CREPE = 10; // secondes
const CHAUDRON = 263, CARTE_IRWISH = 350, BBL_CHAUDRON = [3, 15], DUREE_CHAUDRON = 5 * 60 * 1000;
const BILLETS = [239, 240, 241, 242, 317];

// Decorations : ce que le jeu ajoute apres la position
const DECORATIONS = {
    283: { fx: 42, modele: () => hasard(1, 5) }, 288: { fx: 42, sens: true }, 289: { fx: 42, sens: true }, 290: { fx: 42, sens: true }, 291: { fx: 42, sens: true },
    292: { fx: 42, couleur: true }, 345: { fx: 49, sens: true }, 346: { fx: 49, sens: true }, 347: { fx: 49, sens: true },
    348: { fx: 49, sens: true, modele: () => 2 }, 349: { fx: 49, sens: true, modele: () => 2 }, 350: { fx: 49, sens: true, modele: () => 2 }
};

// Atelier des skins alchimistes. L'ordre des trois ingredients ne compte pas
const ALCHIMISTES = [504, 505];
const ROSES = 174, LYS = 175, TULIPE = 176, TREFLE = 177, HERBE = 178, FIOLE = 179;
const RECETTES = [
    { nom: 'Potion de rapidité', donne: 14, nombre: 3, avec: [FIOLE, ROSES, HERBE] },
    { nom: 'Potion de saut', donne: 15, nombre: 3, avec: [FIOLE, LYS, HERBE] },
    { nom: 'Potion de nage rapide', donne: 16, nombre: 3, avec: [FIOLE, TULIPE, HERBE] },
    { nom: 'Potion de miniaturisation', donne: 17, nombre: 3, avec: [FIOLE, ROSES, LYS] },
    { nom: 'Potion multicolore', donne: 18, nombre: 3, avec: [FIOLE, LYS, TULIPE] },
    { nom: 'Potion caca', donne: 80, nombre: 3, avec: [FIOLE, HERBE, HERBE] },
    { nom: 'Potion fantôme', donne: 116, nombre: 3, avec: [FIOLE, ROSES, TREFLE] },
    { nom: 'Potion plume', donne: 164, nombre: 3, avec: [FIOLE, LYS, TREFLE] },
    { nom: 'Potion étoile', donne: 163, nombre: 2, avec: [FIOLE, TREFLE, TREFLE] },
    { nom: 'Potion de pierre', donne: 162, nombre: 2, avec: [17, 16, TULIPE] },
    { nom: 'Potion foudre', donne: 165, nombre: 2, avec: [14, 14, TREFLE] },
    { nom: 'Potion gros caca', donne: 166, nombre: 2, avec: [80, 80, ROSES] }
];
const cle = (ingredients) => [...ingredients].sort((a, b) => a - b).join('_');

/**
 * @param db base de donnees (better-sqlite3)
 * @param payer change l'argent d'un compte, en base et en jeu
 * @param aBloque dit si un joueur en a mis un autre en liste noire
 */
function setupObjets({ db, boutique, pouvoirs, payer, aBloque }) {
    const { sac, CATALOGUE } = boutique;
    db.exec(`
        CREATE TABLE IF NOT EXISTS alliances (uid INTEGER PRIMARY KEY, partenaire INTEGER NOT NULL);
        CREATE TABLE IF NOT EXISTS recettes (uid INTEGER NOT NULL, potion INTEGER NOT NULL, PRIMARY KEY (uid, potion));
        CREATE TABLE IF NOT EXISTS coffres_chaudron (uid INTEGER PRIMARY KEY, jour TEXT NOT NULL);
        CREATE TABLE IF NOT EXISTS decorations (uid INTEGER NOT NULL, maison INTEGER NOT NULL, objet INTEGER NOT NULL, x INTEGER, y INTEGER, surface INTEGER,
            sens INTEGER, couleur INTEGER, modele INTEGER, PRIMARY KEY (uid, maison, objet));
    `);
    const inventaire = (objet) => CATALOGUE[objet].jeu[2];
    const fichier = (objet) => CATALOGUE[objet].jeu[0];
    const compter = (client) => { if (client.usage) client.usage.actif = true; };
    const presents = (client) => Object.values(client.map.maps[client.mapId].userList).filter((autre) => !autre.isConsole);

    // Allume ou eteint un effet sur un joueur. Ceux qui arrivent ensuite le voient aussi
    function effet(client, objet, actif, data = new SocketMessage()) {
        const sid = inventaire(objet);
        const fx = client.writeUserFXChange(sid, { loc17: true, id: 6, sid, active: actif, data: [fichier(objet), objet, data], map: true, close: 1 });
        fx.push(0);
        if (actif) client.fxUser[sid] = fx;
        else delete client.fxUser[sid];
    }
    const porte = (client, objet) => !!client.fxUser[inventaire(objet)];

    // Change le skin d'un joueur, puis le lui rend. Renvoie de quoi le rendre plus tot
    function transformer(client, skin, secondes) {
        if (client.data.TRANSFORME) return;
        const avant = client.mainUser.skinId;
        client.reloadSkin(skin);
        const rendre = () => {
            clearTimeout(minuteur);
            if (client.data.TRANSFORME != rendre) return;
            delete client.data.TRANSFORME;
            if (client.connected && client.mainUser.skinId == skin) client.reloadSkin(avant);
        };
        const minuteur = setTimeout(rendre, secondes * 1000);
        client.data.TRANSFORME = rendre;
        return true;
    }

    // ---- Plantes

    // Dessine ou retire une plante. L'effet est garde sur la carte pour les joueurs suivants
    function dessiner(client, plante, actif = true) {
        const { objet, sid } = plante, { fx, carnivore, bambou } = PLANTES[objet], p = new SocketMessage();
        if (bambou) p.bitWriteUnsignedInt(BIT_USER_ID, plante.uid);
        else p.bitWriteBoolean(plante.arrosee);
        p.bitWriteSignedInt(16, plante.x);
        p.bitWriteSignedInt(16, plante.y);
        p.bitWriteUnsignedInt(8, plante.surface);
        p.bitWriteString(plante.nom);
        if (fx == 29) p.bitWriteUnsignedInt(5, plante.couleur);
        p.bitWriteString(plante.pseudo);
        p.bitWriteUnsignedInt(32, plante.fin);
        if (carnivore || bambou) {
            p.bitWriteUnsignedInt(32, plante.attrape);
            p.bitWriteUnsignedInt(BIT_USER_PID, plante.proie);
        }
        if (bambou) p.bitWriteBoolean(plante.sens);
        const data = { id: 5, sid, active: actif, data: [fx, objet, p], map: true, close: 1 }, map = client.map.maps[plante.carte];
        const dessin = client.fxManager.writeMapFXChange(client, data, plante.carte);
        if (actif) map.objectList[plante.numero] = dessin;
        else map.delete(plante.numero);
    }
    function planter(client, objet, message) {
        const map = client.map.maps[client.mapId], plantes = map.data.PLANTES || (map.data.PLANTES = {});
        if (Object.keys(plantes).length >= PLANTES_MAX) return client.sendMsg('Il y a trop de plantes sur cette carte.');
        if (PLANTES[objet].bambou) message.bitReadUnsignedInt(BIT_USER_ID);
        else message.bitReadBoolean();
        const plante = {
            objet, carte: client.mapId, x: message.bitReadSignedInt(16), y: message.bitReadSignedInt(16), surface: message.bitReadUnsignedInt(8), nom: message.bitReadString(),
            couleur: PLANTES[objet].fx == 29 ? message.bitReadUnsignedInt(5) : 0,
            uid: client.uid, pseudo: client.pseudo, arrosee: false, fin: heure() + VIE_PLANTE, attrape: 0, proie: 0, sens: false
        };
        plante.sid = map.objectPid;
        plante.numero = map.addObject({}); // reserve la place, remplie par dessiner
        plantes[plante.sid] = plante;
        dessiner(client, plante);
        plante.minuteur = setTimeout(() => arracher(client, plante), VIE_PLANTE * 1000);
    }
    function arracher(client, plante) {
        clearTimeout(plante.minuteur);
        delete client.map.maps[plante.carte].data.PLANTES[plante.sid];
        dessiner(client, plante, false);
    }
    const plantesDe = (client) => client.map.maps[client.mapId].data.PLANTES || {};
    const mure = (plante) => plante.arrosee || plante.fin - VIE_PLANTE + POUSSE <= heure();
    function arroser(client, plante) {
        if (plante.arrosee || PLANTES[plante.objet].bambou) return;
        plante.arrosee = true;
        dessiner(client, plante);
    }
    const arroserCarte = (client) => Object.values(plantesDe(client)).forEach((plante) => arroser(client, plante));

    function cueillir(client, plante) {
        const { petale, skin, bbl, trefles } = PLANTES[plante.objet];
        if (!client.uid) return client.sendMsg('Il faut un compte pour récolter les plantes.');
        if (!petale && !skin || !mure(plante)) return;
        arracher(client, plante);
        if (petale) {
            const p = new SocketMessage();
            p.bitWriteUnsignedInt(5, plante.couleur);
            p.bitWriteUnsignedInt(5, 1); // une pluie de petales
            const data = { loc17: true, id: 6, sid: ARROSER, active: true, data: [29, ARROSER, p], map: true };
            client.writeUserFXChange(ARROSER, data);
            clearTimeout(client.data.FLEUR);
            client.data.FLEUR = setTimeout(() => client.connected && client.writeUserFXChange(ARROSER, { ...data, active: false }), 60 * 1000);
            const gagne = [petale, ...(hasard(1, 2) == 1 ? [HERBE] : []), ...(hasard(1, 4) == 1 ? [TREFLE] : [])];
            for (const objet of gagne) sac.ajouter(client.uid, objet, 1);
            return client.sendMsg(`Tu récoltes : ${gagne.map((objet) => CATALOGUE[objet].nom).join(', ')}.`);
        }
        if (hasard(1, CHANCE_RECOLTE) > 1) return void transformer(client, skin, 60);
        if (trefles) {
            const nombre = hasard(...trefles);
            sac.ajouter(client.uid, TREFLE, nombre);
            return client.sendMsg(`Bonne récolte : ${nombre} trèfle${nombre > 1 ? 's' : ''} !`);
        }
        const gain = hasard(...bbl);
        payer(client.uid, gain);
        client.sendMsg(`Bonne récolte : ${gain} BBL !`);
    }
    // Message 42 : 0 arroser, 1 cueillir
    function jardiner(client, message) {
        const action = message.bitReadUnsignedInt(2), plante = plantesDe(client)[message.bitReadUnsignedInt(BIT_FX_SID)];
        if (!plante) return;
        if (action == 1) cueillir(client, plante);
        else if (JARDINIERS.includes(client.mainUser.skinId)) arroser(client, plante);
    }
    // La plante carnivore avale un joueur, le bambou le catapulte
    function attraper(client, message, sorte) {
        if (message.bitReadUnsignedInt(3) != 0) return;
        const plante = plantesDe(client)[message.bitReadUnsignedInt(BIT_FX_SID)];
        if (!plante || !PLANTES[plante.objet][sorte] || heure() - plante.attrape < 3 || sorte == 'carnivore' && !mure(plante)) return;
        plante.attrape = heure();
        plante.proie = client.pid;
        if (sorte == 'bambou') plante.sens = message.bitReadBoolean();
        dessiner(client, plante);
    }

    // ---- Alliances

    const partenaireDe = (uid) => (db.prepare('SELECT partenaire FROM alliances WHERE uid = ?').get(uid) || {}).partenaire;
    boutique.sac.donnees[ALLIANCE] = (uid) => {
        const p = new SocketMessage();
        if (partenaireDe(uid)) p.bitWriteUnsignedInt(BIT_USER_ID, partenaireDe(uid));
        return p;
    };
    const demandes = new Map(); // uid invite -> uid de celui qui demande
    const pseudoDe = (uid) => (db.prepare('SELECT pseudo FROM users WHERE ID = ?').get(uid) || {}).pseudo || '?';
    const estAilleurs = (client) => ['DONJON', 'MANOIR', 'PYRAMIDE', 'MAISON_ACTIF', 'ISDIE'].some((cle) => client.data[cle]) || client.mapId == 10;

    function allier(client, message) {
        const action = message.bitReadUnsignedInt(3), lie = partenaireDe(client.uid);
        if (action == 0) {
            const autre = client.getPlayerByUid(message.bitReadUnsignedInt(BIT_USER_ID));
            if (lie) return client.sendMsg('Tu es déjà uni(e). Romps d\'abord ton alliance.');
            if (!autre || autre == client || !autre.uid) return client.sendMsg('Ce blabla n\'est pas connecté.');
            if (partenaireDe(autre.uid)) return client.sendMsg(`${autre.pseudo} est déjà uni(e) à quelqu'un.`);
            client.sendMsg(`Tu proposes une alliance à ${autre.pseudo}.`);
            if (aBloque(autre.uid, client.uid)) return; // sans le dire a celui qui demande
            demandes.set(autre.uid, client.uid);
            const p = new SocketMessage();
            p.bitWriteUnsignedInt(3, 0);
            p.bitWriteUnsignedInt(BIT_USER_ID, client.uid);
            p.bitWriteString(client.pseudo);
            const sid = inventaire(ALLIANCE);
            autre.writeUserFXChange(sid, { loc17: true, id: 6, sid, active: true, data: [fichier(ALLIANCE), ALLIANCE, p], map: false });
        } else if (action == 2 && lie) {
            const autre = client.getPlayerByUid(lie);
            if (!autre) return client.sendMsg(`${pseudoDe(lie)} n'est pas connecté(e).`);
            if (autre.serverId != client.serverId) return client.sendMsg(`${autre.pseudo} est dans un autre univers.`);
            if (estAilleurs(autre) || estAilleurs(client)) return client.sendMsg('Impossible de rejoindre ton partenaire pour le moment.');
            client.teleportToMap(1, autre.mapId, client.serverId, 4);
        } else if (action == 3 && lie) {
            db.transaction(() => {
                db.prepare('DELETE FROM alliances WHERE uid IN (?, ?)').run(client.uid, lie);
                for (const uid of [client.uid, lie]) sac.ajouter(uid, ALLIANCE, -1);
            })();
            client.sendMsg(`Ton alliance avec ${pseudoDe(lie)} est rompue.`);
            const autre = client.getPlayerByUid(lie);
            if (autre) autre.sendMsg(`${client.pseudo} a rompu votre alliance.`);
        }
    }
    function repondreAlliance(client, message) {
        if (message.bitReadUnsignedInt(3) != 1) return;
        const accepte = message.bitReadBoolean(), uid = message.bitReadUnsignedInt(BIT_USER_ID);
        if (demandes.get(client.uid) != uid) return;
        demandes.delete(client.uid);
        const autre = client.getPlayerByUid(uid);
        if (!accepte) return void (autre && autre.sendMsg(`${client.pseudo} refuse ton alliance.`));
        if (partenaireDe(uid) || partenaireDe(client.uid) || sac.nombre(uid, ALLIANCE) < 1) return client.sendMsg('Cette alliance n\'est plus possible.');
        db.transaction(() => {
            const lier = db.prepare('INSERT INTO alliances VALUES (?, ?)');
            lier.run(uid, client.uid);
            lier.run(client.uid, uid);
            sac.ajouter(client.uid, ALLIANCE, 1);
            sac.montrer(uid, ALLIANCE);
        })();
        client.sendMsg(`Te voilà uni(e) à ${pseudoDe(uid)} !`);
        if (autre) autre.sendMsg(`${client.pseudo} accepte ton alliance !`);
    }

    // ---- Poele a crepes. Sans sirop, seule l'animation se joue

    function cuisiner(client, message) {
        const commande = message.bitReadUnsignedInt(2);
        if (commande != 3) {
            delete client.data.CREPE;
            return effet(client, POELE, commande == 0 && !porte(client, POELE));
        }
        if (!porte(client, POELE)) return;
        const action = message.bitReadUnsignedInt(3), p = new SocketMessage();
        p.bitWriteBoolean(true);
        p.bitWriteUnsignedInt(2, action == 2 ? 1 : 0);
        if (action == 1) {
            client.data.CREPE = { debut: Date.now(), sirop: pouvoirs.possede(client.uid, SIROP) };
            p.bitWriteBoolean(true);
            p.bitWriteBoolean(true);
            p.bitWriteUnsignedInt(5, DUREE_CREPE);
            p.bitWriteUnsignedInt(32, heure());
            if (!client.data.CREPE.sirop) client.sendMsg('Sans sirop de saule pleureur, ta crêpe ne sera pas mangeable !');
        } else if (action != 2) p.bitWriteBoolean(false);
        const garde = client.fxUser[inventaire(POELE)], sid = inventaire(POELE);
        client.writeUserFXChange(sid, { loc17: true, id: 6, sid, active: true, data: [fichier(POELE), POELE, p], map: true });
        client.fxUser[sid] = garde; // un nouveau venu voit seulement la poele
        const crepe = client.data.CREPE;
        if (action == 3 && crepe && crepe.sirop && Date.now() - crepe.debut > (DUREE_CREPE - 2) * 1000 && sac.retirer(client.uid, SIROP, 1)) {
            sac.ajouter(client.uid, CREPE, 1);
            client.sendMsg('Ta crêpe est prête ! Elle est dans ton sac.');
        }
        if (action != 1 && action != 2) delete client.data.CREPE;
    }

    // ---- Chaudron magique

    function poserChaudron(client, message) {
        const p = new SocketMessage();
        p.bitWriteUnsignedInt(BIT_USER_ID, client.uid);
        p.bitWriteSignedInt(17, message.bitReadSignedInt(17));
        p.bitWriteSignedInt(17, message.bitReadSignedInt(17));
        retirerChaudron(client);
        const map = client.map.maps[client.mapId], carte = client.mapId;
        const data = { id: 5, sid: map.objectPid, active: true, data: [fichier(CHAUDRON), CHAUDRON, p], map: true, close: 1 };
        const numero = client.writeMapFXChange(data);
        const retirer = () => {
            clearTimeout(minuteur);
            delete client.data.CHAUDRON;
            map.delete(numero);
            client.fxManager.writeMapFXChange(client, { ...data, active: false }, carte);
        };
        const minuteur = setTimeout(retirer, DUREE_CHAUDRON);
        client.data.CHAUDRON = retirer;
    }
    const retirerChaudron = (client) => client.data.CHAUDRON && client.data.CHAUDRON();
    function toucherChaudron(client, message) {
        const action = message.bitReadUnsignedInt(3);
        const sid = message.bitReadUnsignedInt(BIT_FX_SID);
        const existe = Object.values(client.map.maps[client.mapId].objectList).some((objet) => objet[1] == sid && objet[3] && objet[3][1] == CHAUDRON);
        if (!existe || !client.uid) return;
        if (action == 2) return client.mapId != CARTE_IRWISH && client.teleportToMap(1, CARTE_IRWISH, client.serverId, 4);
        if (action != 1) return;
        const jour = new Date().toLocaleDateString('en-CA'), p = client.getChannel(message.bitReadUnsignedInt(BIT_CHANNEL_ID));
        const ouvert = db.prepare('SELECT 1 FROM coffres_chaudron WHERE uid = ? AND jour = ?').get(client.uid, jour);
        p.bitWriteUnsignedInt(3, 1);
        p.bitWriteBoolean(!ouvert);
        if (!ouvert) {
            const gain = hasard(...BBL_CHAUDRON);
            db.prepare('INSERT OR REPLACE INTO coffres_chaudron VALUES (?, ?)').run(client.uid, jour);
            payer(client.uid, gain);
            p.bitWriteString(`Le coffre contient ${gain} BBL !`);
        }
        client.send(p);
    }

    // ---- Decorations : gardees en base pour chaque maison de leur proprietaire

    // Les maisons du meme modele partagent une carte : on n'envoie qu'aux joueurs de la bonne
    function dessinerDecoration(joueurs, ligne, actif) {
        const { fx, sens, couleur, modele } = DECORATIONS[ligne.objet];
        for (const joueur of joueurs) {
            const p = new SocketMessage();
            p.bitWriteUnsignedInt(BIT_USER_ID, ligne.uid);
            p.bitWriteSignedInt(17, ligne.x);
            p.bitWriteSignedInt(17, ligne.y);
            p.bitWriteUnsignedInt(8, ligne.surface);
            if (sens) p.bitWriteBoolean(!!ligne.sens);
            if (couleur) p.bitWriteUnsignedInt(5, ligne.couleur);
            if (modele) p.bitWriteUnsignedInt(4, ligne.modele);
            joueur.fxManager.writeMapFXChange(joueur, { id: 5, sid: inventaire(ligne.objet), active: actif, data: [fx, ligne.objet, p], map: false, close: 1 });
        }
    }
    const habitants = (client) => presents(client).filter((autre) => autre.data.MAISON_ACTIF == client.data.MAISON_ACTIF);
    function decorer(client, objet, message) {
        const maison = client.data.MAISON_ACTIF;
        if (!maison || maison.owner != client || client.mapId != maison.mapId) return client.sendMsg('Les décorations se posent dans ta maison.');
        const ancienne = db.prepare('SELECT * FROM decorations WHERE uid = ? AND maison = ? AND objet = ?').get(client.uid, maison.mid, objet);
        if (ancienne) {
            db.prepare('DELETE FROM decorations WHERE uid = ? AND maison = ? AND objet = ?').run(client.uid, maison.mid, objet);
            return dessinerDecoration(habitants(client), ancienne, false);
        }
        message.bitReadUnsignedInt(BIT_USER_ID);
        const { sens, couleur, modele } = DECORATIONS[objet];
        const ligne = {
            uid: client.uid, maison: maison.mid, objet, x: message.bitReadSignedInt(17), y: message.bitReadSignedInt(17), surface: message.bitReadUnsignedInt(8),
            sens: sens && message.bitReadBoolean() ? 1 : 0, couleur: couleur ? message.bitReadUnsignedInt(5) : 0, modele: modele ? modele() : 0
        };
        db.prepare('INSERT INTO decorations VALUES (@uid, @maison, @objet, @x, @y, @surface, @sens, @couleur, @modele)').run(ligne);
        dessinerDecoration(habitants(client), ligne, true);
    }
    // Un joueur arrive sur une carte. Le jeu a besoin d'un instant pour dessiner la maison
    function arriver(client) {
        const maison = client.data.MAISON_ACTIF;
        if (!maison || client.mapId != maison.mapId) return;
        setTimeout(() => {
            if (!client.connected || client.data.MAISON_ACTIF != maison || client.mapId != maison.mapId) return;
            for (const ligne of db.prepare('SELECT * FROM decorations WHERE uid = ? AND maison = ?').all(maison.owner.uid, maison.mid)) dessinerDecoration([client], ligne, true);
        }, 1500);
    }

    // ---- Atelier de l'alchimiste

    function atelier(client, message) {
        const action = message.bitReadUnsignedInt(3), fenetre = message.bitReadUnsignedInt(16);
        const p = new SocketMessage(1, 13);
        p.bitWriteUnsignedInt(16, fenetre);
        p.bitWriteUnsignedInt(3, action);
        if (action == 1) {
            const connues = new Set(db.prepare('SELECT potion FROM recettes WHERE uid = ?').all(client.uid).map(({ potion }) => potion));
            RECETTES.forEach(({ nom, donne, nombre, avec }, i) => {
                if (!connues.has(donne)) return;
                p.bitWriteBoolean(true);
                p.bitWriteUnsignedInt(8, i + 1);
                p.bitWriteUnsignedInt(8, i + 1);
                for (const objet of avec) p.bitWriteSignedInt(BIT_FX_SID, objet);
                p.bitWriteString(nom);
                p.bitWriteUnsignedInt(4, 2); // une recette simple : tant de potions
                p.bitWriteUnsignedInt(5, nombre);
                p.bitWriteUnsignedInt(BIT_FX_SID, donne);
                p.bitWriteUnsignedInt(4, 0);
            });
            p.bitWriteBoolean(false);
            p.bitWriteUnsignedInt(6, RECETTES.length);
            return client.send(p);
        }
        if (action != 0 || !client.uid) return;
        const melange = [0, 1, 2].map(() => message.bitReadUnsignedInt(BIT_FX_SID));
        const recette = RECETTES.find(({ avec }) => cle(avec) == cle(melange));
        const besoins = {};
        for (const objet of melange) besoins[objet] = (besoins[objet] || 0) + 1;
        const manque = Object.entries(besoins).some(([objet, nombre]) => !sac.illimite(client.uid, objet) && sac.nombre(client.uid, objet) < nombre);
        let texte = 'Ce mélange ne donne rien. Tu récupères tes ingrédients.', apprise = false;
        if (manque) texte = 'Il te manque des ingrédients.';
        else if (recette) db.transaction(() => {
            for (const [objet, nombre] of Object.entries(besoins)) if (!sac.illimite(client.uid, objet)) sac.retirer(client.uid, objet, nombre);
            sac.ajouter(client.uid, recette.donne, recette.nombre);
            apprise = db.prepare('INSERT OR IGNORE INTO recettes VALUES (?, ?)').run(client.uid, recette.donne).changes == 1;
            texte = `Tu obtiens ${recette.nombre} × ${recette.nom} !`;
        })();
        p.bitWriteString(texte);
        p.bitWriteBoolean(apprise);
        client.send(p);
    }

    // ---- Entrees : messages du jeu

    function poissonDavril(client, message) {
        const autre = client.getUserByPid(message.bitReadUnsignedInt(BIT_USER_PID)), graine = message.bitReadUnsignedInt(16);
        if (!autre || autre == client || autre.mapId != client.mapId) return;
        const poissons = autre.data.POISSONS || (autre.data.POISSONS = new Set());
        if (poissons.size >= POISSONS_MAX) return client.sendMsg(`${autre.pseudo} a déjà assez de poissons dans le dos !`);
        const sid = 35001 + (client.fxManager.fxsid % 5000), p = new SocketMessage();
        p.bitWriteUnsignedInt(16, graine);
        const data = { loc17: true, id: 6, sid, active: true, data: [fichier(POISSON), POISSON, p], map: true };
        const fx = autre.writeUserFXChange(sid, data);
        autre.fxUser[sid] = fx;
        poissons.add(sid);
        compter(client);
        setTimeout(() => {
            poissons.delete(sid);
            delete autre.fxUser[sid];
            if (autre.connected) autre.writeUserFXChange(sid, { ...data, active: false });
        }, DUREE_POISSON);
    }
    function offrir(client, objet, message) {
        const uid = message.bitReadUnsignedInt(BIT_USER_ID), autre = presents(client).find((joueur) => joueur.uid == uid && uid);
        if (!autre || autre == client) return client.sendMsg('Ce blabla n\'est plus sur cette carte.');
        const p = new SocketMessage(), sid = inventaire(objet);
        p.bitWriteUnsignedInt(32, heure());
        p.bitWriteUnsignedInt(32, heure() + 15);
        const data = { loc17: true, id: 6, sid, active: true, data: [23, 155, p], map: true, close: 1 }; // le voila dans une bulle en coeur
        autre.writeUserFXChange(sid, data);
        setTimeout(() => autre.connected && autre.writeUserFXChange(sid, { ...data, active: false }), 15 * 1000);
        compter(client);
        const nom = objet == ROSE ? 'une rose' : 'un chocolat';
        autre.sendMsg(`${client.pseudo} t'offre ${nom} !`);
        client.sendMsg(`Tu offres ${nom} à ${autre.pseudo}.`);
    }
    function boirePotionCaca(client) {
        if (porte(client, POTION_CACA) || !transformer(client, SKIN_CACA, 60)) return;
        const p = new SocketMessage();
        p.bitWriteUnsignedInt(8, 60);
        effet(client, POTION_CACA, true, p);
        setTimeout(() => client.connected && effet(client, POTION_CACA, false), 60 * 1000);
    }
    function mettreEnBouteille(client) {
        if (client.data.BOUTEILLE) {
            const avant = client.data.BOUTEILLE;
            delete client.data.BOUTEILLE;
            if (client.mainUser.skinId == SKIN_BOUTEILLE) client.reloadSkin(avant);
        } else if (client.mainUser.skinId != SKIN_BOUTEILLE) {
            client.data.BOUTEILLE = client.mainUser.skinId;
            client.reloadSkin(SKIN_BOUTEILLE);
        }
    }

    const simples = {
        [POISSON]: (client, data) => poissonDavril(client, data),
        [BOUTEILLE]: mettreEnBouteille,
        [CERF_VOLANT]: (client, data) => {
            if (data.bitReadUnsignedInt(2) == 3) return;
            const p = new SocketMessage();
            p.bitWriteUnsignedInt(5, data.bitReadUnsignedInt(5));
            effet(client, CERF_VOLANT, !porte(client, CERF_VOLANT), p);
        },
        [LAMPION_BOUGIES]: (client) => effet(client, LAMPION_BOUGIES, !porte(client, LAMPION_BOUGIES)),
        [BOUEE]: (client) => effet(client, BOUEE, !porte(client, BOUEE)),
        [POELE]: cuisiner,
        [CHAUDRON]: poserChaudron
    };
    /**
     * Un objet est utilise depuis le sac (message 6/8)
     * @param data ce que le jeu envoie avec, ou null
     * @param message la suite du message
     * @returns faux si l'objet n'est pas gere ici
     */
    function utiliser(client, numero, data, message) {
        const objet = numero == ARROSER ? ARROSER : numero - 10000;
        if (objet == ARROSER) jardiner(client, message);
        else if (BILLETS.includes(objet)) client.sendMsg('Les billets se jouent sur le site, à la page « La loterie » de la boutique.');
        else if (objet == POTION_CACA) boirePotionCaca(client);
        else if (objet == CANON) { if (transformer(client, SKIN_CANON, 60)) compter(client); } // le skin previent quand le tir est fini
        else if (objet == ALLIANCE) allier(client, message);
        else if (objet == ROSE || objet == CHOCOLAT) offrir(client, objet, message);
        else if (PLANTES[objet]) { if (data) planter(client, objet, data); }
        else if (DECORATIONS[objet]) { if (data) decorer(client, objet, data); }
        else if (simples[objet]) { if (data) simples[objet](client, data); }
        else return false;
        return true;
    }
    // Message 6/15. Renvoie faux s'il n'est pas gere ici
    const recevoir = (client, fx, message) => {
        const faire = { 5: repondreAlliance, 25: toucherChaudron, 27: (c, m) => attraper(c, m, 'carnivore'), 30: (c, m) => attraper(c, m, 'bambou') }[fx];
        if (faire) faire(client, message);
        return !!faire;
    };

    // Action d'un skin qui depense un objet : renvoie le nombre restant, a montrer au joueur, ou null pour refuser
    function depenserAction(client, action) {
        const skin = client.mainUser.skinId;
        const objet = skin == SKIN_BOUTEILLE && action == 1 ? SPLASH : SKINS_BOOST.includes(skin) && action == ACTION_BOOST ? BOOST : 0;
        if (!objet) return undefined;
        if (!pouvoirs.prendre(client, objet)) return null;
        const p = new SocketMessage();
        p.bitWriteUnsignedInt(32, sac.nombre(client.uid, objet));
        return p;
    }
    // Message 7/1, envoye par le skin porte. Renvoie faux s'il n'est pas gere ici
    function actionSkin(client, message) {
        const skin = client.mainUser.skinId, position = message.bitPosition;
        if (message.bitReadUnsignedInt(GlobalProperties.BIT_SKIN_ID) == skin) {
            if (skin == SKIN_CANON && client.data.TRANSFORME) return client.data.TRANSFORME(), true;
            if (ALCHIMISTES.includes(skin)) return atelier(client, message), true;
            if (SKINS_BOOST.includes(skin) && message.bitReadUnsignedInt(3) == 0) { // tableau de bord de la voiture
                const p = new SocketMessage(1, 13);
                p.bitWriteUnsignedInt(16, message.bitReadUnsignedInt(16));
                p.bitWriteUnsignedInt(3, 0);
                p.bitWriteUnsignedInt(16, Math.min(65535, sac.nombre(client.uid, BOOST)));
                return client.send(p), true;
            }
        }
        message.bitPosition = position;
        return false;
    }
    function quitter(client) {
        if (client.data.CHAUDRON) client.data.CHAUDRON();
        demandes.delete(client.uid);
    }

    return { utiliser, recevoir, arriver, quitter, arroserCarte, depenserAction, actionSkin, boirePotionCaca };
}

module.exports = setupObjets;
