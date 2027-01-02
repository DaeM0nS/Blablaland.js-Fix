/*
 * Blablataille navale : bataille navale entre deux joueurs du meme univers (fichier d'effet 10).
 *
 * Chacun place cinq bateaux sur sa grille, puis tire a son tour. Un tir peut faire gagner un POWA,
 * une forme de tir plus grande, utilise au tour suivant du meme joueur.
 */
const crypto = require('crypto');
const SocketMessage = require('./blablaland/client/SocketMessage.js');
const GlobalProperties = require('./blablaland/bbl/GlobalProperties.js');

const FX = 10;
const LARGEUR = 15, HAUTEUR = 12;
const PRISON = 10;
const INVITATION = 2 * 60 * 1000; // duree d'une invitation
const PLACEMENT = 10 * 60 * 1000; // temps pour placer ses bateaux
const TOUR = 90 * 1000; // le jeu passe le tour lui-meme au bout de 30 secondes
const JETONS_GAGNANT = 30;
const CHANCE_POWA = 6; // un tir sur six

// Bateaux de la grille, puis cases de chaque type de bateau selon sa rotation
const FLOTTE = [0, 1, 1, 2, 3];
const HORIZONTAL = [[-1, 0], [0, 0], [1, 0]], VERTICAL = [[0, 1], [0, 0], [0, -1]];
const BATEAUX = [
    [[[0, 0], [0, -1]], [[0, 0], [1, 0]], [[0, 0], [0, 1]], [[0, 0], [-1, 0]]],
    [VERTICAL, HORIZONTAL, VERTICAL, HORIZONTAL],
    [[...VERTICAL, [0, -2]], [...HORIZONTAL, [2, 0]], [...VERTICAL, [0, 2]], [...HORIZONTAL, [-2, 0]]],
    [[...VERTICAL, [0, -2], [1, 1], [1, 0], [1, -1]], [...HORIZONTAL, [2, 0], [-1, 1], [0, 1], [1, 1]],
        [...VERTICAL, [0, 2], [-1, -1], [-1, 0], [-1, 1]], [...HORIZONTAL, [-2, 0], [1, -1], [0, -1], [-1, -1]]]
];

// Formes de tir. Le numero est aussi celui du texte affiche par le jeu ("POWA ETOILE !!"...)
const carre = (rayon, garder) => {
    const cases = [];
    for (let y = -rayon; y <= rayon; y++) for (let x = -rayon; x <= rayon; x++) if (garder(Math.abs(x), Math.abs(y))) cases.push([x, y]);
    return cases;
};
const ligne = [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6, 7, -7];
const SIMPLE = [[0, 0]];
const TIRS = [
    SIMPLE,
    carre(1, (x, y) => x == y), // etoile
    carre(2, (x, y) => x == y || !x || !y), // super etoile
    [[0, 0], [1, 0]], // double
    SIMPLE, // ce numero n'a pas de texte dans le jeu
    carre(1, (x, y) => !x || !y), // plus
    carre(1, () => true), // cratere
    carre(3, (x, y) => x + y < 5), // apocalypse
    carre(1, (x, y) => x || y), // donut
    ligne.map((y) => [0, y]), // colonne de feu
    ligne.map((x) => [x, 0]) // trait de mort
];
// Les petits POWA sortent plus souvent
const POWAS = [3, 3, 3, 3, 5, 5, 5, 1, 1, 1, 8, 8, 6, 6, 2, 9, 10, 7];

const RATE = 0, TOUCHE = 1, COULE = 2, IGNORE = 3;
const FIN = { DECONNEXION: 1, SILENCE: 2, ABANDON: 3 };
const cle = (x, y) => x + ',' + y;

// Lit et verifie les bateaux envoyes par un joueur. Renvoie null si la grille est impossible
function lireFlotte(message) {
    const bateaux = [];
    while (message.bitReadBoolean()) {
        if (bateaux.length >= FLOTTE.length) return null;
        bateaux.push({ type: message.bitReadUnsignedInt(3), x: message.bitReadUnsignedInt(5), y: message.bitReadUnsignedInt(5), rotation: message.bitReadUnsignedInt(2) });
        // les cases sont renvoyees par le jeu, mais on ne se fie qu'aux formes connues ici
        for (let i = 0; message.bitReadBoolean(); i++) {
            if (i > 10) return null;
            message.bitReadUnsignedInt(6);
        }
    }
    if (bateaux.map(({ type }) => type).sort().join() != FLOTTE.join()) return null;
    const occupees = new Set();
    for (const bateau of bateaux) {
        bateau.cases = new Set();
        for (const [dx, dy] of BATEAUX[bateau.type][bateau.rotation]) {
            const x = bateau.x + dx, y = bateau.y + dy;
            if (x < 0 || y < 0 || x >= LARGEUR || y >= HAUTEUR || occupees.has(cle(x, y))) return null;
            occupees.add(cle(x, y));
            bateau.cases.add(cle(x, y));
        }
    }
    return bateaux;
}

/**
 * @param jetons compte des jetons
 * @param aBloque dit si un joueur en a mis un autre en liste noire
 */
function setupNavale({ jetons, aBloque }) {
    const parties = new Map(); // numero -> { numero, joueurs: [2], tour, horloge }
    let invitations = []; // { de, a, fin }
    let dernierNumero = 0, dernierEffet = 0;

    function envoyer(client, action, data, map = false) {
        dernierEffet = dernierEffet % 5000 + 1;
        // 40000 a 45000 : numeros d'effet que le reste du jeu n'utilise pas
        client.writeUserFXChange(40000 + dernierEffet, { loc17: true, id: 6, sid: 40000 + dernierEffet, active: true, data: [FX, action, data], map });
    }
    const pourPartie = (partie) => {
        const p = new SocketMessage();
        p.bitWriteUnsignedInt(16, partie.numero);
        return p;
    };
    const enPartie = (client) => [...parties.values()].find((partie) => partie.joueurs.some((joueur) => joueur.client == client));

    function inviter(client, uid) {
        const autre = client.getPlayerByUid(uid);
        if (!client.uid) return client.sendMsg('Tu dois être inscrit pour jouer à la Blablataille navale.');
        if (!autre || !autre.connected) return client.sendMsg('Ce blabla n\'est plus dans cet univers.');
        if (autre == client) return client.sendMsg('Impossible de jouer contre toi-même !');
        if (enPartie(client)) return client.sendMsg('Tu as déjà une Blablataille navale en cours.');
        if (enPartie(autre)) return client.sendMsg(`${autre.pseudo} est déjà en pleine Blablataille navale.`);
        if (client.mapId == PRISON || autre.mapId == PRISON) return client.sendMsg('Impossible de jouer à la Blablataille navale si l\'un des deux joueurs est en prison !');

        invitations = invitations.filter(({ fin }) => fin > Date.now());
        if (invitations.some(({ de, a }) => de == autre && a == client)) return commencer(autre, client);
        const deja = invitations.some(({ de, a }) => de == client && a == autre);
        if (deja) return client.sendMsg(`${autre.pseudo} a déjà reçu ton invitation. Attends sa réponse.`);
        invitations.push({ de: client, a: autre, fin: Date.now() + INVITATION });
        client.sendMsg(`Invitation envoyée à ${autre.pseudo}.`);
        if (aBloque(autre.uid, client.uid)) return; // sans le dire a celui qui invite
        const p = new SocketMessage();
        p.bitWriteString(client.pseudo);
        p.bitWriteUnsignedInt(GlobalProperties.BIT_USER_ID, client.uid);
        p.bitWriteUnsignedInt(GlobalProperties.BIT_USER_PID, client.pid);
        envoyer(autre, 1, p);
    }

    function commencer(...clients) {
        invitations = invitations.filter(({ de, a }) => !clients.includes(de) && !clients.includes(a));
        do dernierNumero = dernierNumero % 65535 + 1; while (parties.has(dernierNumero));
        const partie = {
            numero: dernierNumero, tour: null, horloge: null,
            joueurs: clients.map((client) => ({ client, bateaux: null, recus: new Set(), reussis: 0, tir: 0 }))
        };
        parties.set(partie.numero, partie);
        for (const [i, client] of clients.entries()) {
            const adversaire = clients[1 - i], p = pourPartie(partie);
            p.bitWriteString(adversaire.pseudo);
            p.bitWriteUnsignedInt(GlobalProperties.BIT_USER_ID, adversaire.uid);
            for (const cases of TIRS) {
                p.bitWriteBoolean(true);
                p.bitWriteUnsignedInt(8, cases.length);
                for (const [x, y] of cases) {
                    p.bitWriteSignedInt(4, x);
                    p.bitWriteSignedInt(4, y);
                }
            }
            p.bitWriteBoolean(false);
            envoyer(client, 2, p);
        }
        attendre(partie, PLACEMENT, () => {
            for (const joueur of partie.joueurs) prevenirFin(partie, joueur.client, FIN.SILENCE);
            for (const { client } of partie.joueurs) client.sendMsg('La Blablataille navale est annulée : les bateaux n\'ont pas été placés à temps.');
            fermer(partie);
        });
    }

    function attendre(partie, delai, action) {
        clearTimeout(partie.horloge);
        partie.horloge = setTimeout(action, delai);
        partie.horloge.unref();
    }
    function fermer(partie) {
        clearTimeout(partie.horloge);
        parties.delete(partie.numero);
    }
    function prevenirFin(partie, client, raison) {
        if (!client.connected) return;
        const p = pourPartie(partie);
        p.bitWriteUnsignedInt(8, raison);
        envoyer(client, 3, p);
    }
    // Un joueur s'en va : la partie est annulee, sans jetons
    function abandonner(partie, joueur, raison) {
        fermer(partie);
        prevenirFin(partie, autreQue(partie, joueur).client, raison);
    }
    const autreQue = (partie, joueur) => partie.joueurs.find((autre) => autre != joueur);

    function attendreTir(partie) {
        attendre(partie, TOUR, () => {
            prevenirFin(partie, partie.tour.client, FIN.SILENCE);
            partie.tour.client.sendMsg('La Blablataille navale est annulée : tu n\'as pas joué à temps.');
            abandonner(partie, partie.tour, FIN.ABANDON);
        });
    }

    function placer(partie, joueur, message) {
        if (joueur.bateaux) return;
        const bateaux = lireFlotte(message);
        if (!bateaux) {
            for (const { client } of partie.joueurs) prevenirFin(partie, client, 4);
            return fermer(partie);
        }
        joueur.bateaux = bateaux;
        if (!autreQue(partie, joueur).bateaux) return envoyer(joueur.client, 4, pourPartie(partie));
        partie.tour = partie.joueurs[crypto.randomInt(2)];
        for (const membre of partie.joueurs) {
            const p = pourPartie(partie);
            p.bitWriteBoolean(membre == partie.tour);
            p.bitWriteUnsignedInt(4, 0);
            envoyer(membre.client, 5, p);
        }
        attendreTir(partie);
    }

    function viser(partie, joueur, message) {
        if (partie.tour != joueur) return;
        const p = pourPartie(partie), visible = message.bitReadBoolean();
        p.bitWriteBoolean(visible);
        if (visible) for (let i = 0; i < 2; i++) p.bitWriteSignedInt(6, message.bitReadSignedInt(6));
        envoyer(autreQue(partie, joueur).client, 6, p);
    }

    function tirer(partie, joueur, message) {
        if (partie.tour != joueur) return;
        const adversaire = autreQue(partie, joueur);
        const x = message.bitReadSignedInt(6), y = message.bitReadSignedInt(6), forme = joueur.tir;
        const resultats = TIRS[forme].map(([dx, dy]) => {
            const cx = x + dx, cy = y + dy;
            if (cx < 0 || cy < 0 || cx >= LARGEUR || cy >= HAUTEUR || adversaire.recus.has(cle(cx, cy))) return IGNORE;
            adversaire.recus.add(cle(cx, cy));
            const bateau = adversaire.bateaux.find(({ cases }) => cases.has(cle(cx, cy)));
            if (!bateau) return RATE;
            joueur.reussis++;
            return [...bateau.cases].every((place) => adversaire.recus.has(place)) ? COULE : TOUCHE;
        });
        const gagne = adversaire.bateaux.every(({ cases }) => [...cases].every((place) => adversaire.recus.has(place)));
        const joue = resultats.some((resultat) => resultat != IGNORE);
        const powa = joue && !gagne && crypto.randomInt(CHANCE_POWA) == 0 ? POWAS[crypto.randomInt(POWAS.length)] : 0;
        joueur.tir = powa;

        for (const { client } of partie.joueurs) {
            const p = pourPartie(partie);
            p.bitWriteUnsignedInt(GlobalProperties.BIT_USER_ID, joueur.client.uid);
            p.bitWriteSignedInt(6, x);
            p.bitWriteSignedInt(6, y);
            p.bitWriteUnsignedInt(4, forme);
            p.bitWriteUnsignedInt(7, resultats.length);
            for (const resultat of resultats) p.bitWriteUnsignedInt(2, resultat);
            p.bitWriteUnsignedInt(4, adversaire.tir); // forme du prochain tir, donc de l'adversaire
            p.bitWriteUnsignedInt(4, powa);
            p.bitWriteBoolean(gagne);
            envoyer(client, 7, p, true); // visible par toute la carte
        }
        if (!gagne) {
            partie.tour = adversaire;
            return attendreTir(partie);
        }
        fermer(partie);
        for (const [membre, nombre] of [[joueur, JETONS_GAGNANT], [adversaire, adversaire.reussis]]) {
            if (!nombre) continue;
            jetons.ajouter(membre.client.uid, 'navale', nombre);
            const p = new SocketMessage();
            p.bitWriteUnsignedInt(7, nombre);
            p.bitWriteUnsignedInt(16, partie.numero);
            envoyer(membre.client, 8, p);
        }
    }

    return {
        // Message 8/1 du jeu
        recevoir(client, message) {
            const action = message.bitReadUnsignedInt(8);
            if (action == 1) return inviter(client, message.bitReadUnsignedInt(GlobalProperties.BIT_USER_ID));
            const partie = parties.get(message.bitReadUnsignedInt(16));
            const joueur = partie && partie.joueurs.find((membre) => membre.client == client);
            if (!joueur) return;
            if (action == 2) abandonner(partie, joueur, FIN.ABANDON);
            else if (action == 3) placer(partie, joueur, message);
            else if (action == 4) viser(partie, joueur, message);
            else if (action == 5) tirer(partie, joueur, message);
        },
        deconnecter(client) {
            invitations = invitations.filter(({ de, a }) => de != client && a != client);
            const partie = enPartie(client);
            if (partie) abandonner(partie, partie.joueurs.find((joueur) => joueur.client == client), FIN.DECONNEXION);
        }
    };
}

module.exports = setupNavale;
