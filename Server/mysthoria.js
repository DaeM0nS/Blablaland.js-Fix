/*
 * Mysthoria : pioche, sac, machine de la mine, cubes et drapeau (fichier d'effet 37).
 *
 * Un diamant est cache sur chaque carte. Chaque coup de pioche rapporte des dechets a recycler dans
 * la machine de la mine, parfois un objet, et plante un drapeau qui montre de quel cote est le
 * diamant. Le trouver rapporte des fragments : ce sont les jetons Mysthoria de la page /compte/jetons.
 */
const SocketMessage = require('./blablaland/client/SocketMessage.js');
const GlobalProperties = require('./blablaland/bbl/GlobalProperties.js');

const FX = 37;
const PIOCHE = 245, SAC = 251, CATALYSEUR = 252, CUBE = 255, DRAPEAU = 259;
const EFFET = { DIAMANT: 0, CUBE: 1 };
const DECHETS = { 246: 'Boîte de conserve', 247: 'Pneu abîmé', 248: 'Peau de banane', 249: 'Os mâché', 250: 'Chaussure' };
const FRAGMENT = 0; // son numero dans le sac

const CARTES_INTERDITES = [10, 499]; // prison et donjon
const DUREE = 5; // secondes pour creuser
const TOLERANCE = 1500; // l'heure du jeu n'est pas exactement celle du serveur
const LARGEUR = [80, 870]; // ou se cache le diamant : les cartes font toutes au moins 950 de large
const PORTEE = 60; // distance a laquelle on le trouve
const FRAGMENTS = 10;
const CHANCE_OBJET = 15; // en pourcentage, sinon ce sont des dechets
const OBJETS = [
    { objet: CUBE, nombre: 5, nom: 'cubes' }, { objet: PIOCHE, nombre: 3, nom: 'pioches' },
    { objet: 307, nombre: 1, nom: 'bandage pour le donjon' }, { objet: 305, nombre: 1, nom: 'potion de vie pour le donjon' },
    { objet: CATALYSEUR, nombre: 1, nom: 'catalyseur des mines' }
];

const DUREE_CUBE = 60 * 1000, PORTEE_CUBE = 200, CUBES_MAX = 40; // par carte

// Recettes affichees par la machine de la carte 20 : dechet -> nombre
const RECETTES = {
    258: { ingredients: { 252: 2, 248: 35, 246: 35, 247: 20 }, unique: true },
    254: { ingredients: { 252: 4, 249: 100, 246: 20, 250: 20 }, unique: true },
    255: { ingredients: { 252: 1, 246: 1, 247: 1, 250: 1 }, nombre: 30 },
    257: { ingredients: { 252: 2, 248: 10, 247: 60, 250: 20 }, unique: true },
    588: { ingredients: { 252: 4, 246: 25, 247: 25, 250: 25, 248: 25 }, skin: true }
};
const REPONSE = { MANQUE: 0, POSSEDE: 1, GAGNE: 2 };

const hasard = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
const auHasard = (liste) => liste[hasard(0, liste.length - 1)];

/**
 * @param db base de donnees (better-sqlite3)
 * @param boutique sac et skins des joueurs (boutique.js)
 */
function setupMysthoria({ db, jetons, boutique }) {
    const { sac } = boutique;
    const chantiers = new Map(); // client -> { debut, carte }
    let dernierEffet = 0;

    // Effet sur le joueur, montre a toute la carte ou a lui seul
    function effet(client, objet, donnees, map) {
        dernierEffet = dernierEffet % 5000 + 1;
        const sid = 50000 + dernierEffet; // numeros que le reste du jeu n'utilise pas
        client.writeUserFXChange(sid, { loc17: true, id: 6, sid, active: true, data: [FX, objet, donnees], map });
    }
    // Effet qui dure : garde dans fxUser pour ceux qui arrivent sur la carte
    function effetDurable(client, objet, active, donnees = new SocketMessage()) {
        const sid = 10000 + objet;
        if (!active && !client.fxUser[sid]) return;
        const ecrit = client.writeUserFXChange(sid, { loc17: true, id: 6, sid, active, data: [FX, objet, donnees], close: 1, map: true });
        if (active) client.fxUser[sid] = [...ecrit, 0];
        else delete client.fxUser[sid];
    }

    // ---- Pioche

    function diamant(client) {
        const carte = client.map.maps[client.mapId];
        if (carte.diamant === undefined) carte.diamant = hasard(...LARGEUR);
        return carte.diamant;
    }
    function commencer(client) {
        if (chantiers.has(client)) return;
        if (!client.uid) return client.sendMsg('Tu dois être inscrit pour piocher.');
        if (CARTES_INTERDITES.includes(client.mapId)) return client.sendMsg('Tu ne peux pas piocher ici.');
        if (!sac.nombre(client.uid, PIOCHE)) return;
        const p = new SocketMessage();
        p.bitWriteUnsignedInt(2, 0);
        p.bitWriteUnsignedInt(5, DUREE);
        p.bitWriteUnsignedInt(32, Number(GlobalProperties.getServerTime()[0]));
        effetDurable(client, PIOCHE, true, p);
        chantiers.set(client, { debut: Date.now(), carte: client.mapId });
    }
    function arreter(client) {
        if (chantiers.delete(client)) effetDurable(client, PIOCHE, false);
    }
    // Fenetre du resultat, pour le joueur seul
    function annoncer(client, genre, objet, nombre, texte) {
        const p = new SocketMessage();
        p.bitWriteUnsignedInt(2, 1);
        p.bitWriteUnsignedInt(5, 0);
        p.bitWriteUnsignedInt(3, genre);
        p.bitWriteUnsignedInt(GlobalProperties.BIT_FX_SID, objet);
        p.bitWriteUnsignedInt(5, nombre);
        p.bitWriteString(texte);
        effet(client, PIOCHE, p, false);
    }
    function finir(client) {
        const chantier = chantiers.get(client);
        if (!chantier || Date.now() - chantier.debut < DUREE * 1000 - TOLERANCE) return;
        arreter(client);
        if (chantier.carte != client.mapId || !sac.retirer(client.uid, PIOCHE, 1)) return;

        const x = client.mainUser.position.x / 100, cible = diamant(client);
        if (Math.abs(x - cible) <= PORTEE) {
            delete client.map.maps[client.mapId].diamant; // un autre se cache ailleurs
            jetons.ajouter(client.uid, 'mysthoria', FRAGMENTS);
            effet(client, EFFET.DIAMANT, new SocketMessage(), true);
            return annoncer(client, 3, FRAGMENT, FRAGMENTS, `${FRAGMENTS} fragments de Mysthoriä`);
        }
        if (hasard(1, 100) <= CHANCE_OBJET) {
            const { objet, nombre, nom } = auHasard(OBJETS);
            sac.ajouter(client.uid, objet, nombre);
            annoncer(client, 2, objet, nombre, `${nombre} ${nom}`);
        } else {
            const objet = Number(auHasard(Object.keys(DECHETS))), nombre = hasard(1, 3);
            sac.ajouter(client.uid, objet, nombre);
            annoncer(client, 1, objet, nombre, `${DECHETS[objet]} x${nombre}`);
        }
        const p = new SocketMessage();
        p.bitWriteUnsignedInt(2, 2);
        p.bitWriteBoolean(cible > x); // le drapeau montre de quel cote chercher
        effet(client, PIOCHE, p, true);
    }

    // ---- Cubes

    function poserCube(client, message) {
        const x = message.bitReadSignedInt(17), y = message.bitReadSignedInt(17), carte = client.map.maps[client.mapId];
        const { position } = client.mainUser;
        if (!client.uid || CARTES_INTERDITES.includes(client.mapId) || Date.now() - (client.data.DERNIER_CUBE || 0) < 800) return;
        if (Math.hypot(position.x / 100 - x, position.y / 100 - y) > PORTEE_CUBE) return;
        if ((carte.cubes || 0) >= CUBES_MAX) return client.sendMsg('Il y a déjà trop de cubes ici.');
        if (!sac.retirer(client.uid, CUBE, 1)) return;
        client.data.DERNIER_CUBE = Date.now();
        carte.cubes = (carte.cubes || 0) + 1;

        const p = new SocketMessage();
        p.bitWriteSignedInt(17, x);
        p.bitWriteSignedInt(17, y);
        dernierEffet = dernierEffet % 5000 + 1;
        const cube = { id: 5, sid: 50000 + dernierEffet, active: true, data: [FX, EFFET.CUBE, p], map: true }, mapId = client.mapId;
        const numero = client.writeMapFXChange(cube, mapId);
        setTimeout(() => {
            carte.cubes--;
            carte.delete(numero);
            client.fxManager.writeMapFXChange(client, { ...cube, active: false, close: 1 }, mapId);
        }, DUREE_CUBE).unref();
    }

    // ---- Machine de la mine

    const possede = (client, numero) => RECETTES[numero].skin ? boutique.possedeSkin(client.login, numero) : RECETTES[numero].unique && sac.nombre(client.uid, numero) > 0;
    const recycler = db.transaction((client, numero) => {
        const recette = Object.hasOwn(RECETTES, numero) && RECETTES[numero];
        if (!recette || !client.uid) return REPONSE.MANQUE;
        if (possede(client, numero)) return REPONSE.POSSEDE;
        const ingredients = Object.entries(recette.ingredients);
        if (ingredients.some(([objet, nombre]) => sac.nombre(client.uid, objet) < nombre)) return REPONSE.MANQUE;
        for (const [objet, nombre] of ingredients) sac.retirer(client.uid, Number(objet), nombre);
        if (recette.skin) boutique.donnerSkin(client.login, numero);
        else sac.ajouter(client.uid, numero, recette.nombre || 1);
        return REPONSE.GAGNE;
    });
    function contenu(client, p) {
        const { reste = 0 } = jetons.lire(client.uid).mysthoria || {};
        const lignes = [...Object.keys(DECHETS), CATALYSEUR].map((objet) => [Number(objet), sac.nombre(client.uid, objet)]);
        for (const [objet, nombre] of [...lignes, [FRAGMENT, reste]]) {
            p.bitWriteBoolean(true);
            p.bitWriteUnsignedInt(GlobalProperties.BIT_FX_SID, objet);
            p.bitWriteUnsignedInt(16, Math.min(nombre, 65535));
        }
        p.bitWriteBoolean(false);
    }

    return {
        /** Objets de Mysthoria utilises par un joueur */
        OBJETS: [PIOCHE, SAC, CUBE, DRAPEAU].map((objet) => 10000 + objet),
        utiliser(client, objet, message) {
            if (objet == 10000 + PIOCHE) {
                const action = message.bitReadUnsignedInt(2);
                if (action == 0) commencer(client);
                else if (action == 2) arreter(client);
                else if (action == 3) finir(client);
            } else if (objet == 10000 + CUBE) poserCube(client, message);
            else if (objet == 10000 + DRAPEAU) effetDurable(client, DRAPEAU, message.bitReadBoolean());
        },
        /** Sac et machine : message 6/15 du fichier d'effet 22 */
        recevoir(client, message) {
            const action = message.bitReadUnsignedInt(3), p = client.getChannel(message.bitReadUnsignedInt(GlobalProperties.BIT_CHANNEL_ID));
            if (action == 0) {
                p.bitWriteUnsignedInt(3, 0);
                contenu(client, p);
            } else if (action == 1) p.bitWriteUnsignedInt(3, recycler(client, message.bitReadUnsignedInt(GlobalProperties.BIT_FX_SID)));
            else return;
            client.send(p);
        },
        /** Le joueur change de carte ou part */
        arreter
    };
}

module.exports = setupMysthoria;
