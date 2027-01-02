/*
 * TicTacToe : partie de morpion entre deux joueurs du meme univers (fichier d'effet 11).
 *
 * Le jeu d'origine contient l'invitation et la fenetre, mais ni regles ni pions : la grille est
 * jouee dans fx/11/fx.js, et le serveur verifie chaque coup.
 */
const crypto = require('crypto');
const SocketMessage = require('./blablaland/client/SocketMessage.js');
const GlobalProperties = require('./blablaland/bbl/GlobalProperties.js');

const FX = 11, INVITE = 1, DEBUT = 2, FIN = 3, TOUR = 5, COUP = 7; // objets du fichier d'effet
const RAISON = { DECONNEXION: 1, SILENCE: 2, ABANDON: 3, PRISON: 5 };
const PRISON = 10;
const INVITATION = 2 * 60 * 1000; // duree d'une invitation
const DELAI = 60 * 1000; // pour jouer un coup
const LIGNES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];

/**
 * @param aBloque dit si un joueur en a mis un autre en liste noire
 */
function setupMorpion({ aBloque }) {
    const parties = new Map(); // numero -> { numero, joueurs: [2], grille: [9], tour, prets, horloge }
    let invitations = []; // { de, a, fin }
    let dernierNumero = 0, dernierEffet = 0;

    function envoyer(client, objet, ...valeurs) {
        if (!client.connected) return;
        const p = new SocketMessage();
        for (const [taille, valeur] of valeurs) {
            if (taille == 'bool') p.bitWriteBoolean(valeur);
            else if (taille == 'texte') p.bitWriteString(valeur);
            else if (taille < 0) p.bitWriteSignedInt(-taille, valeur);
            else p.bitWriteUnsignedInt(taille, valeur);
        }
        dernierEffet = dernierEffet % 500 + 1;
        const sid = 65000 + dernierEffet; // numeros que le reste du jeu n'utilise pas
        client.writeUserFXChange(sid, { loc17: true, id: 6, sid, active: true, data: [FX, objet, p], map: false });
    }
    const enPartie = (client) => [...parties.values()].find((partie) => partie.joueurs.includes(client));
    const autreQue = (partie, client) => partie.joueurs.find((autre) => autre != client);

    function inviter(client, uid) {
        const autre = client.getPlayerByUid(uid);
        if (!client.uid) return client.sendMsg('Tu dois être inscrit pour jouer au TicTacToe.');
        if (!autre || !autre.connected) return client.sendMsg('Ce blabla n\'est plus dans cet univers.');
        if (autre == client) return client.sendMsg('Impossible de jouer contre toi-même !');
        if (enPartie(client)) return client.sendMsg('Tu as déjà un TicTacToe en cours.');
        if (enPartie(autre)) return client.sendMsg(`${autre.pseudo} est déjà en plein TicTacToe.`);
        if (client.mapId == PRISON || autre.mapId == PRISON) return client.sendMsg('Impossible de jouer au TicTacToe si l\'un des deux joueurs est en prison !');

        invitations = invitations.filter(({ fin }) => fin > Date.now());
        if (invitations.some(({ de, a }) => de == autre && a == client)) return commencer(autre, client);
        if (invitations.some(({ de, a }) => de == client && a == autre)) return client.sendMsg(`${autre.pseudo} a déjà reçu ton invitation. Attends sa réponse.`);
        invitations.push({ de: client, a: autre, fin: Date.now() + INVITATION });
        client.sendMsg(`Invitation envoyée à ${autre.pseudo}.`);
        if (aBloque(autre.uid, client.uid)) return; // sans le dire a celui qui invite
        envoyer(autre, INVITE, ['texte', client.pseudo], [GlobalProperties.BIT_USER_ID, client.uid], [GlobalProperties.BIT_USER_PID, client.pid]);
    }

    function commencer(...joueurs) {
        invitations = invitations.filter(({ de, a }) => !joueurs.includes(de) && !joueurs.includes(a));
        do dernierNumero = dernierNumero % 65535 + 1; while (parties.has(dernierNumero));
        const partie = { numero: dernierNumero, joueurs, grille: new Array(9).fill(null), tour: null, prets: new Set(), horloge: null };
        parties.set(partie.numero, partie);
        for (const client of joueurs) {
            const adversaire = autreQue(partie, client);
            envoyer(client, DEBUT, [16, partie.numero], ['texte', adversaire.pseudo], [GlobalProperties.BIT_USER_ID, adversaire.uid]);
        }
        attendre(partie);
    }
    function attendre(partie) {
        clearTimeout(partie.horloge);
        partie.horloge = setTimeout(() => {
            fermer(partie);
            for (const client of partie.joueurs) {
                envoyer(client, FIN, [16, partie.numero], [8, RAISON.SILENCE]);
                if (client.connected) client.sendMsg('Le TicTacToe est annulé : le coup n\'a pas été joué à temps.');
            }
        }, DELAI);
        partie.horloge.unref();
    }
    function fermer(partie) {
        clearTimeout(partie.horloge);
        parties.delete(partie.numero);
    }
    function abandonner(partie, client, raison) {
        fermer(partie);
        envoyer(autreQue(partie, client), FIN, [16, partie.numero], [8, raison]);
    }
    function donnerTour(partie, client) {
        partie.tour = client;
        for (const membre of partie.joueurs) envoyer(membre, TOUR, [16, partie.numero], ['bool', membre == client]);
        attendre(partie);
    }

    function jouer(partie, client, x, y) {
        const place = y * 3 + x;
        if (partie.tour != client || x < 0 || x > 2 || y < 0 || y > 2 || partie.grille[place]) return;
        if (partie.joueurs.some((joueur) => joueur.mapId == PRISON)) {
            fermer(partie);
            for (const joueur of partie.joueurs) envoyer(joueur, FIN, [16, partie.numero], [8, RAISON.PRISON]);
            return;
        }
        partie.grille[place] = client;
        const gagne = LIGNES.some((ligne) => ligne.every((numero) => partie.grille[numero] == client));
        const fini = gagne || partie.grille.every(Boolean);
        for (const membre of partie.joueurs) {
            envoyer(membre, COUP, [16, partie.numero], [GlobalProperties.BIT_USER_ID, client.uid], [-6, x], [-6, y], ['bool', fini]);
        }
        if (fini) fermer(partie);
        else donnerTour(partie, autreQue(partie, client));
    }

    return {
        /** Message 8/2 du jeu */
        recevoir(client, message) {
            const action = message.bitReadUnsignedInt(8);
            if (action == 1) return inviter(client, message.bitReadUnsignedInt(GlobalProperties.BIT_USER_ID));
            const partie = parties.get(message.bitReadUnsignedInt(16));
            if (!partie || !partie.joueurs.includes(client)) return;
            if (action == 2) abandonner(partie, client, RAISON.ABANDON);
            else if (action == 3) {
                partie.prets.add(client);
                if (partie.prets.size == 2 && !partie.tour) donnerTour(partie, partie.joueurs[crypto.randomInt(2)]);
            } else if (action == 5) jouer(partie, client, message.bitReadSignedInt(6), message.bitReadSignedInt(6));
        },
        deconnecter(client) {
            invitations = invitations.filter(({ de, a }) => de != client && a != client);
            const partie = enPartie(client);
            if (partie) abandonner(partie, client, RAISON.DECONNEXION);
        }
    };
}

module.exports = setupMorpion;
