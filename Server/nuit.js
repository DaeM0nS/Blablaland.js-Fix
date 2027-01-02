/*
 * Guerre des Creatures de la Nuit (fichier d'effet 40) : vampires, loups-garous, zombies et chasseurs.
 *
 * Elle commence et finit avec la nuit du jeu, dans les deux premiers univers. Le jeu calcule les
 * morsures et les fleches, et c'est la victime qui les annonce : le serveur verifie, contamine et compte.
 */
const SocketMessage = require('./blablaland/client/SocketMessage.js');
const GlobalProperties = require('./blablaland/bbl/GlobalProperties.js');

const FX = 40, DEBUT = 1, FIN = 2, POINTS = 3; // objets du fichier d'effet
const SID_GUERRE = 141, SID_CONTAMINATION = 4; // le deuxieme est impose par les skins
const UNIVERS = [0, 1];
const NOMS = ['Vampires', 'Loups-garous', 'Zombies', 'Chasseurs'], CHASSEURS = 3;
const SKINS = [[418, 419, 436, 437, 92, 93], [90, 91, 563, 564], [424, 425], [606, 607]];

// Meme calcul que le ciel du jeu : une journee de 2 h 30, decalee dans l'univers Legende
const JOURNEE = 2.5 * 3600 * 1000, DECALAGE = { 1: 1.5 * 3600 * 1000 }, NUIT = 0.2;

const DUREE_CONTAMINATION = 5 * 60 * 1000;
const MEME_VICTIME = 20 * 1000; // une victime rapporte au plus un point par monstre dans ce delai
const CARTE_PRETE = 1500; // le fichier d'effet a besoin de la carte : on attend un peu apres l'arrivee
const HISTORIQUE = 30; // jours, pour le graphique de la fenetre

const equipeDuSkin = (skin) => SKINS.findIndex((skins) => skins.includes(skin));
const jourActuel = () => Math.floor(Date.now() / 86400000);
function faitNuit(univers, quand = Date.now()) {
    const heure = (quand + (DECALAGE[univers] || 0)) % JOURNEE / JOURNEE;
    return heure < NUIT || heure > 1 - NUIT;
}

/**
 * @param db base de donnees (better-sqlite3)
 * @param clients fonction qui donne tous les joueurs connectes
 */
function setupNuit({ db, clients }) {
    db.exec(`CREATE TABLE IF NOT EXISTS nuit_equipes (univers INTEGER NOT NULL, jour INTEGER NOT NULL, equipe INTEGER NOT NULL, points INTEGER NOT NULL, PRIMARY KEY (univers, jour, equipe));
        CREATE TABLE IF NOT EXISTS nuit_joueurs (uid INTEGER NOT NULL, equipe INTEGER NOT NULL, points INTEGER NOT NULL, PRIMARY KEY (uid, equipe))`);
    const guerres = UNIVERS.map((univers) => ({ univers, active: false, equipes: [0, 0, 0, 0], joueurs: new Map(), aEnvoyer: false }));
    const informes = new WeakSet(); // joueurs dont le jeu connait deja la guerre en cours
    let dernierEffet = 0;

    const guerreDe = (client) => guerres.find(({ univers }) => univers == client.serverId);
    const presents = (guerre) => clients().filter((client) => client.serverId == guerre.univers && !client.isConsole && client.connected);
    const equipeDe = (client) => equipeDuSkin(client.data.CONTAMINE ? client.data.CONTAMINE.skin : client.mainUser.skinId);

    // ---- Messages au jeu

    function envoyer(client, objet, guerre, sid, debut) {
        const p = new SocketMessage();
        if (objet == DEBUT) p.bitWriteBoolean(debut);
        if (objet != FIN && !debut) for (const points of guerre.equipes) p.bitWriteUnsignedInt(20, points);
        client.writeUserFXChange(sid, { loc17: true, id: 6, sid, active: true, data: [FX, objet, p], map: false });
    }
    const nouveauSid = () => 60001 + (dernierEffet = (dernierEffet + 1) % 5000); // numeros que le reste du jeu n'utilise pas

    // ---- Contamination : la victime prend l'apparence du monstre

    function guerir(client) {
        const contamination = client.data.CONTAMINE;
        if (!contamination) return;
        clearTimeout(contamination.fin);
        delete client.data.CONTAMINE;
        client.data.GUERI = Date.now();
        client.writeUserFXChange(SID_CONTAMINATION, { loc17: true, id: 4, sid: SID_CONTAMINATION, active: false, data: contamination.effet, map: true });
    }
    function contaminer(client, skin) {
        guerir(client);
        const effet = new SocketMessage();
        effet.bitWriteBoolean(true);
        effet.bitWriteUnsignedInt(6, 5); // change l'apparence
        effet.bitWriteUnsignedInt(GlobalProperties.BIT_SKIN_ID, skin);
        effet.bitWriteBoolean(false);
        const ecrit = client.writeUserFXChange(SID_CONTAMINATION, { loc17: true, id: 4, sid: SID_CONTAMINATION, active: true, data: effet, map: true });
        client.fxUser[SID_CONTAMINATION] = [...ecrit, 0]; // pour ceux qui arrivent sur la carte
        client.data.CONTAMINE = { skin, effet, fin: setTimeout(() => client.connected && guerir(client), DUREE_CONTAMINATION).unref() };
    }

    // ---- Points

    const ajouterEquipe = db.prepare('INSERT INTO nuit_equipes VALUES (?, ?, ?, 1) ON CONFLICT DO UPDATE SET points = points + 1');
    const ajouterJoueur = db.prepare('INSERT INTO nuit_joueurs VALUES (?, ?, 1) ON CONFLICT DO UPDATE SET points = points + 1');
    function marquer(guerre, client, equipe) {
        guerre.equipes[equipe]++;
        guerre.aEnvoyer = true;
        ajouterEquipe.run(guerre.univers, jourActuel(), equipe);
        if (!client.uid) return;
        ajouterJoueur.run(client.uid, equipe);
        const cle = client.uid + '/' + equipe, ligne = guerre.joueurs.get(cle) || { uid: client.uid, equipe, points: 0 };
        guerre.joueurs.set(cle, { ...ligne, pseudo: client.pseudo, points: ligne.points + 1 });
    }

    // La victime annonce qui l'a mordue, ou quel chasseur l'a guerie d'une fleche
    function attaquant(client, lire) {
        const uid = lire.bitReadUnsignedInt(GlobalProperties.BIT_USER_ID), guerre = guerreDe(client);
        if (!guerre || !guerre.active) return null;
        const autre = presents(guerre).find((present) => present.uid == uid && present != client && present.mapId == client.mapId);
        const equipe = autre ? equipeDe(autre) : -1;
        return equipe < 0 ? null : { guerre, autre, equipe };
    }
    function point(client, lire) {
        const { guerre, autre, equipe } = attaquant(client, lire) || {};
        if (!guerre) return;
        if (equipe == CHASSEURS) {
            if (Date.now() - (client.data.GUERI || 0) > 3000) return;
            client.data.GUERI = 0;
        } else if (equipeDe(client) == equipe) return;
        const cle = autre.uid + '/' + equipe, maintenant = Date.now(), touches = client.data.NUIT = client.data.NUIT || {};
        if (maintenant - (touches[cle] || 0) < MEME_VICTIME) return;
        touches[cle] = maintenant;
        marquer(guerre, autre, equipe);
    }

    // ---- Debut et fin

    const surCarte = (client) => client.mapLoaded && Date.now() - (client.data.ARRIVEE || 0) >= CARTE_PRETE;
    // Rattrape ce qui s'est passe pendant un changement de carte
    function synchroniser(client) {
        const guerre = guerreDe(client);
        if (!guerre || !client.connected || !surCarte(client)) return;
        if (guerre.active && informes.has(client)) envoyer(client, POINTS, guerre, nouveauSid());
        else if (guerre.active) {
            informes.add(client);
            envoyer(client, DEBUT, guerre, SID_GUERRE, false);
        } else if (informes.delete(client)) envoyer(client, FIN, guerre, nouveauSid());
    }

    function commencer(guerre) {
        Object.assign(guerre, { active: true, equipes: [0, 0, 0, 0], joueurs: new Map(), aEnvoyer: false });
        for (const client of presents(guerre)) {
            if (!surCarte(client)) continue; // prevenu a son arrivee
            informes.add(client);
            envoyer(client, DEBUT, guerre, SID_GUERRE, true);
        }
    }
    function finir(guerre) {
        guerre.active = false;
        for (const client of presents(guerre)) {
            if (surCarte(client) && informes.delete(client)) envoyer(client, FIN, guerre, nouveauSid());
            guerir(client);
        }
    }
    function surveiller() {
        for (const guerre of guerres) {
            const nuit = faitNuit(guerre.univers);
            if (nuit && !guerre.active) commencer(guerre);
            else if (!nuit && guerre.active) finir(guerre);
            else if (guerre.aEnvoyer) {
                guerre.aEnvoyer = false;
                for (const client of presents(guerre)) if (surCarte(client) && informes.has(client)) envoyer(client, POINTS, guerre, nouveauSid());
            }
        }
    }
    setInterval(surveiller, 2000).unref();

    // ---- Fenetre du classement

    const lireHistorique = db.prepare('SELECT equipe, SUM(points) points FROM nuit_equipes WHERE univers = ? AND jour > ? GROUP BY equipe');
    function classementDeLaNuit(client, lire) {
        const reponse = client.getChannel(lire.bitReadUnsignedInt(GlobalProperties.BIT_CHANNEL_ID)), guerre = guerreDe(client);
        if (!guerre) return;
        const historique = lireHistorique.all(guerre.univers, jourActuel() - HISTORIQUE);
        reponse.bitWriteUnsignedInt(GlobalProperties.BIT_TYPE, 1);
        NOMS.forEach((_, equipe) => {
            const total = historique.find((ligne) => ligne.equipe == equipe);
            reponse.bitWriteUnsignedInt(20, guerre.equipes[equipe]);
            reponse.bitWriteUnsignedInt(20, total ? Math.min(total.points, 1048575) : 0);
            const premiers = [...guerre.joueurs.values()].filter((joueur) => joueur.equipe == equipe).sort((a, b) => b.points - a.points);
            for (let rang = 0; rang < 3; rang++) {
                reponse.bitWriteBoolean(rang in premiers);
                if (!(rang in premiers)) continue;
                reponse.bitWriteUnsignedInt(GlobalProperties.BIT_USER_ID, premiers[rang].uid);
                reponse.bitWriteString(premiers[rang].pseudo);
                reponse.bitWriteUnsignedInt(20, premiers[rang].points);
            }
        });
        client.send(reponse);
    }

    return {
        /** Le joueur arrive sur une carte */
        arriver(client) {
            if (client.isConsole) return;
            client.data.ARRIVEE = Date.now();
            setTimeout(synchroniser, CARTE_PRETE + 50, client).unref();
        },
        /** Message 8/4 du jeu */
        recevoir(client, lire) {
            const action = lire.bitReadUnsignedInt(GlobalProperties.BIT_STYPE);
            if (action == 1) point(client, lire);
            else if (action == 2) classementDeLaNuit(client, lire);
        },
        /** Mordu : message 6/15 du fichier d'effet 34 */
        mordre(client, lire) {
            const { autre, equipe } = attaquant(client, lire) || {};
            if (!autre || equipe == CHASSEURS || equipe == equipeDe(client)) return;
            contaminer(client, autre.data.CONTAMINE ? autre.data.CONTAMINE.skin : autre.mainUser.skinId);
        },
        /** Message 6/9 : une fleche de chasseur l'a gueri */
        guerir(client, lire) {
            if (lire.bitReadUnsignedInt(16) == SID_CONTAMINATION) guerir(client);
        },
        quitter(client) {
            informes.delete(client);
            guerir(client);
        },
        equipeDuSkin,
        /** Pour le site : points de chaque equipe et meilleurs joueurs */
        classement: () => ({
            equipes: NOMS.map((nom, equipe) => ({ nom, points: db.prepare('SELECT SUM(points) n FROM nuit_equipes WHERE equipe = ? AND jour > ?').get(equipe, jourActuel() - HISTORIQUE).n || 0 })),
            joueurs: db.prepare('SELECT users.ID, users.pseudo, equipe, points FROM nuit_joueurs JOIN users ON users.ID = uid ORDER BY points DESC LIMIT 10').all()
                .map((ligne) => ({ ...ligne, equipe: NOMS[ligne.equipe] }))
        })
    };
}

module.exports = setupNuit;
