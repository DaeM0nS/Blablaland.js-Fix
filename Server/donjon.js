/*
 * Donjon : exploration sans fin, seul ou jusqu'a quatre (fichier d'effet 45, objets du fichier 46).
 *
 * Le jeu dessine les salles et bouge les monstres, d'apres site-web/data/fx/45/maps.xml. Le serveur
 * tient les comptes : vie, degats, temps, jetons. Toutes les parties se passent sur la carte 499 ;
 * chaque joueur ne voit que les membres de la sienne (client.data.DONJON).
 */
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const SocketMessage = require('./blablaland/client/SocketMessage.js');
const GlobalProperties = require('./blablaland/bbl/GlobalProperties.js');

const FX = 45, FX_OBJETS = 46;
const CARTE = 499, ENTREE = 501;
const CANAL_SALON = 5, CANAL_INVITE = 6, CANAL_JEU = 7;
const INVITES_MAX = 3;
const COEURS_MAX = 10; // place dans l'affichage du jeu

const SALLES_PAR_BOSS = 5; // un boss apres cinq salles
const VIE_PAR_BOSS = 25; // les monstres gagnent 25 % de vie a chaque boss vaincu
const TEMPS_SALLE = 90, TEMPS_BOSS = 180; // secondes
const INVULNERABLE = 2000; // apres un coup recu
const CHARGEMENT_MAX = 15000; // on n'attend pas plus longtemps un joueur dont le jeu ne repond pas
const PAUSE = 2500; // entre deux salles

// Vie et force des monstres, comme dans le jeu
const MONSTRES = {
    Armure: { vie: 3 }, Faucheuse: { vie: 1 }, Monstre: { vie: 2 }, Sorcier: { vie: 3 }, Squelette: { vie: 2 },
    Zombi: { vie: 4 }, ChauveSouris: { vie: 1 }, Fantome: { vie: 5 }, Boss: { vie: 20, boss: true },
    BossNecro: { vie: 20, boss: true }, BossDamne: { vie: 20, boss: true }
};
const FORCE_MAX = 4;

// Caracteristiques des heros, d'apres leur fiche en boutique. Celles des aventuriers et des damnes n'y sont pas
const MAGE = { vie: 4, force: 4, pouvoir: 'feu' }, ELFE = { vie: 5, force: 2, pouvoir: 'precision' }, PALADIN = { vie: 6, force: 3, pouvoir: 'bouclier' },
    RODEUR = { vie: 4, force: 2, pouvoir: 'ombres', dos: true }, DAMNE = { vie: 5, force: 3, pouvoir: 'charge' }, AVENTURIER = { vie: 4, force: 1 };
const HEROS = {
    627: MAGE, 628: MAGE, 631: ELFE, 632: ELFE, 633: PALADIN, 634: PALADIN, 639: DAMNE, 640: DAMNE, 659: RODEUR, 660: RODEUR,
    635: { vie: 4, force: 1.5, gobelin: true }, 643: { vie: 4, force: 2, pouvoir: 'soin' }, 629: AVENTURIER, 630: AVENTURIER
};
const SKIN_GARCON = 629, SKIN_FILLE = 630;
const FILLE = 2;

// Numeros d'effet lus par les skins : bouclier, invincibilite du paladin, vitesse
const EFFET = { BOUCLIER: 1, AUTRE: 2, INVINCIBLE: 3, FORCE: 4, VITESSE: 5 };

const POTION = 305, BANDAGE = 307, BLIBLI = 304, JOURNAL = 342;
const TALISMANS = { 308: { vie: 1 }, 309: { vie: 2 }, 310: { force: 1 }, 311: { force: 3 } };

// Journal du heros : ordre des lignes de la fenetre du jeu
const CAPACITES = { CRITIQUE: 0, BONUS_CRITIQUE: 1, ESQUIVE: 2, VITESSE: 3, POUVOIR: 4 };
const NIVEAU_MAX = 10, PRIX_REMISE_A_ZERO = 50;
const prixNiveau = (niveau) => {
    let prix = 5;
    for (let i = 1; i < niveau; i++) prix += (i + 1) * 4;
    return prix;
};
const prixTotal = (niveaux) => niveaux.reduce((total, niveau) => {
    for (let i = 1; i <= niveau; i++) total += prixNiveau(i);
    return total;
}, 0);

// Salles : 0 est l'entree, celles sans porte de sortie sont gardees par un boss
const SALLES = fs.readFileSync(path.join(__dirname, 'site-web/data/fx/45/maps.xml'), 'utf8').split('<map ').slice(1).map((salle, id) => ({
    id, sortie: salle.includes('<exit'),
    ennemis: [...salle.matchAll(/<enemy [^>]*?type="(\w+)"/g)].map(([, type]) => MONSTRES[type] || { vie: 2 })
}));
const NORMALES = SALLES.filter(({ id, sortie }) => id && sortie), BOSS = SALLES.filter(({ sortie }) => !sortie);

const hasard = (liste) => liste[crypto.randomInt(liste.length)];
const chance = (pourcent) => crypto.randomInt(1000) < pourcent * 10;
const secondes = () => Math.floor(Date.now() / 1000);

/**
 * @param db base de donnees (better-sqlite3)
 * @param jetons compte des jetons
 * @param boutique sac des joueurs
 * @param aBloque dit si un joueur en a mis un autre en liste noire
 */
function setupDonjon({ db, jetons, boutique, payer, aBloque }) {
    db.exec(`
        CREATE TABLE IF NOT EXISTS donjon_journal (uid INTEGER NOT NULL, capacite INTEGER NOT NULL, niveau INTEGER NOT NULL, PRIMARY KEY (uid, capacite));
        CREATE TABLE IF NOT EXISTS donjon_scores (uid INTEGER PRIMARY KEY, parties INTEGER NOT NULL DEFAULT 0, record INTEGER NOT NULL DEFAULT 0, boss INTEGER NOT NULL DEFAULT 0);
    `);
    const parties = new Map(); // numero -> partie
    let dernierNumero = 0, dernierEffet = 0;

    // ---- Messages

    const USER_ID = GlobalProperties.BIT_USER_ID;
    function canal(client, numero, type) {
        const p = client.getChannel(numero);
        p.bitWriteUnsignedInt(GlobalProperties.BIT_TYPE, type);
        return p;
    }
    // valeurs : suite de [nombre de bits, valeur]. Bits negatifs : nombre signe
    function ecrire(p, valeurs) {
        for (const [bits, valeur] of valeurs) {
            if (bits == 'bool') p.bitWriteBoolean(valeur);
            else if (bits == 'texte') p.bitWriteString(valeur);
            else if (bits < 0) p.bitWriteSignedInt(-bits, valeur);
            else p.bitWriteUnsignedInt(bits, valeur);
        }
        return p;
    }
    const envoyer = (client, numero, type, ...valeurs) => client.connected && client.send(ecrire(canal(client, numero, type), valeurs));
    const aTous = (partie, type, ...valeurs) => partie.joueurs.forEach(({ client }) => envoyer(client, CANAL_JEU, type, ...valeurs));
    const heure = () => [[32, secondes()], [10, Date.now() % 1000]];
    function effet(client, fichier, objet, valeurs = [], map = false) {
        dernierEffet = dernierEffet % 5000 + 1;
        // 45001 a 50000 : numeros d'effet que le reste du jeu n'utilise pas
        client.writeUserFXChange(45000 + dernierEffet, { loc17: true, id: 6, sid: 45000 + dernierEffet, active: true, data: [fichier, objet, ecrire(new SocketMessage(), valeurs)], map });
    }

    const partieDe = (client) => [...parties.values()].find((partie) => partie.hote == client || partie.invites.some((invite) => invite.client == client && invite.accepte) || partie.joueurs.some((joueur) => joueur.client == client));
    const joueurDe = (client) => client.data.DONJON && client.data.DONJON.joueurs.find((joueur) => joueur.client == client);
    const vivants = (partie) => partie.joueurs.filter(({ vie }) => vie > 0);

    // ---- Salon : invitations

    function ouvrirSalon(client) {
        const refus = !client.uid || client.mapId != ENTREE ? 1 : partieDe(client) ? 2 : 0;
        if (!client.uid) client.sendMsg('Tu dois être inscrit pour entrer dans le Donjon.');
        do dernierNumero = dernierNumero % 0x7fffffff + 1; while (parties.has(dernierNumero));
        if (!refus) parties.set(dernierNumero, { numero: dernierNumero, hote: client, invites: [], joueurs: [], commencee: false });
        envoyer(client, CANAL_SALON, 1, [10, refus], [32, refus ? 0 : dernierNumero]);
    }
    const fermerInvitation = (partie, client) => envoyer(client, CANAL_INVITE, 1, [32, partie.numero]);
    function fermerSalon(partie) {
        if (partie.commencee) return;
        parties.delete(partie.numero);
        for (const { client } of partie.invites) fermerInvitation(partie, client);
    }
    function inviter(partie, uid) {
        const client = partie.hote, autre = client.getPlayerByUid(uid);
        if (!autre || autre == client || !autre.connected || autre.mapId != ENTREE) return client.sendMsg('Ce blabla n\'est plus ici.');
        if (partie.invites.some((invite) => invite.client == autre)) return;
        if (partie.invites.length >= INVITES_MAX) return client.sendMsg('Tu ne peux pas inviter plus de trois blablas.');
        if (partieDe(autre)) return client.sendMsg(`${autre.pseudo} est déjà dans une partie.`);
        partie.invites.push({ client: autre, accepte: false });
        envoyer(client, CANAL_SALON, 2, ['texte', autre.pseudo], [USER_ID, autre.uid]);
        // sans le dire a celui qui invite
        if (!aBloque(autre.uid, client.uid)) effet(autre, FX, 1, [[USER_ID, client.uid], ['texte', client.pseudo], [32, partie.numero]]);
    }
    function retirerInvite(partie, uid) {
        const place = partie.invites.findIndex(({ client }) => client.uid == uid);
        if (place < 0) return;
        const [{ client }] = partie.invites.splice(place, 1);
        envoyer(partie.hote, CANAL_SALON, 3, [USER_ID, uid]);
        fermerInvitation(partie, client);
    }
    function repondre(client, message) {
        const partie = parties.get(message.bitReadUnsignedInt(32)), accepte = message.bitReadBoolean();
        const invite = partie && !partie.commencee && partie.invites.find((invite) => invite.client == client);
        if (!invite) return;
        if (!accepte || partieDe(client) && !invite.accepte) return retirerInvite(partie, client.uid);
        if (invite.accepte) return;
        invite.accepte = true;
        envoyer(partie.hote, CANAL_SALON, 4, ['texte', client.pseudo], [USER_ID, client.uid]);
        effet(client, FX, 2, [[32, partie.numero]]);
    }

    // ---- Depart

    const niveaux = (uid) => {
        const lus = Object.fromEntries(db.prepare('SELECT capacite, niveau FROM donjon_journal WHERE uid = ?').all(uid).map(({ capacite, niveau }) => [capacite, niveau]));
        return Object.values(CAPACITES).map((capacite) => lus[capacite] || 0);
    };
    function commencer(partie) {
        const clients = [partie.hote, ...partie.invites.filter(({ accepte }) => accepte).map(({ client }) => client)]
            .filter((client) => client.connected && client.mapLoaded && client.mapId == ENTREE);
        if (!clients.includes(partie.hote)) return fermerSalon(partie);
        partie.commencee = true;
        for (const { client } of partie.invites) fermerInvitation(partie, client);
        partie.invites = [];
        Object.assign(partie, { salle: SALLES[0], passees: 0, bossTues: 0, ennemis: [], etat: 'entree', fin: 0, recentes: [] });
        partie.joueurs = clients.map((client) => {
            client.clearSkin(); // descend de sa monture
            const skin = client.mainUser.skinId, hero = HEROS[skin] || AVENTURIER;
            return {
                client, skin, hero, niveaux: niveaux(client.uid), costume: HEROS[skin] ? skin : client.sex == FILLE ? SKIN_FILLE : SKIN_GARCON,
                vie: hero.vie, vieMax: hero.vie, force: 0, talismans: new Set(), effets: new Map(),
                pouvoirs: hero.pouvoir ? 1 : 0, utilises: 0, touche: 0, coups: new Map(), pret: false, sorti: false, jetons: 0, salles: 0
            };
        });
        for (const { client } of partie.joueurs) {
            client.data.DONJON = partie;
            client.teleportToMap(1, CARTE, client.serverId, 4);
        }
    }

    // Un joueur arrive sur une carte. Appele avant que le jeu ne recoive les occupants de la carte
    function arriver(client, mapId) {
        const joueur = joueurDe(client);
        if (mapId == CARTE && !joueur) return setTimeout(() => client.connected && client.mapId == CARTE && client.teleportToMap(1, ENTREE, client.serverId, 4), 500);
        if (!joueur) return;
        if (mapId == CARTE) {
            client.mainUser.skinId = joueur.costume;
            joueur.arrive = true;
        } else if (joueur.arrive) quitter(joueur, false);
    }

    // Le jeu du Donjon est charge chez ce joueur : il est dans l'entree
    function accueillir(partie, joueur) {
        if (joueur.accueilli) return;
        joueur.accueilli = true;
        envoyerEtat(partie, joueur);
        const vitesse = joueur.niveaux[CAPACITES.VITESSE];
        if (!vitesse) return;
        const p = new SocketMessage();
        ecrire(p, [['bool', true], [6, 2], [-9, 100 + 3 * vitesse], ['bool', true], [6, 15], [2, 1], ['bool', false]]);
        joueur.client.writeUserFXChange(36, { loc17: true, id: 4, sid: 36, active: true, data: p, map: true });
    }
    // Vie, temps restant et pouvoirs. Le jeu rend aussi son pouvoir special au joueur
    function envoyerEtat(partie, joueur) {
        joueur.utilises = 0;
        envoyer(joueur.client, CANAL_JEU, 4, [32, partie.fin], [8, joueur.vie], [8, joueur.vieMax], [8, joueur.pouvoirs], ...heure());
    }

    // ---- Salles

    function minuter(partie, delai, action) {
        clearTimeout(partie.horloge);
        partie.horloge = setTimeout(action, delai);
        partie.horloge.unref();
    }
    function salleSuivante(partie) {
        if (partie.etat == 'fini') return;
        partie.etat = 'chargement';
        const boss = partie.passees && partie.passees % (SALLES_PAR_BOSS + 1) == SALLES_PAR_BOSS;
        const choix = (boss ? BOSS : NORMALES).filter(({ id }) => !partie.recentes.includes(id));
        partie.salle = hasard(choix);
        partie.recentes = [partie.salle.id, ...partie.recentes].slice(0, 8);
        partie.passees++;
        for (const joueur of partie.joueurs) {
            finirEffets(joueur);
            Object.assign(joueur, { pret: false, sorti: false, utilises: 0 });
            if (!joueur.vie) joueur.vie = 1; // les autres l'ont releve
        }
        aTous(partie, 2, [9, partie.salle.id], [10, partie.bossTues]);
        minuter(partie, CHARGEMENT_MAX, () => demarrerSalle(partie));
    }
    function demarrerSalle(partie) {
        if (partie.etat != 'chargement') return;
        partie.etat = 'jeu';
        const vie = partie.bossTues * VIE_PAR_BOSS, duree = partie.salle.sortie ? TEMPS_SALLE : TEMPS_BOSS;
        partie.ennemis = partie.salle.ennemis.map((ennemi) => ({ vie: Math.floor(ennemi.vie + ennemi.vie * vie / 100), boss: ennemi.boss }));
        partie.fin = secondes() + duree;
        aTous(partie, 3, ...heure(), [32, partie.passees], [32, partie.fin], [16, vie]);
        for (const joueur of partie.joueurs) aTous(partie, 8, [8, joueur.vie], [USER_ID, joueur.client.uid]);
        minuter(partie, duree * 1000, () => {
            for (const joueur of vivants(partie)) if (!joueur.sorti) mourir(partie, joueur);
        });
    }
    // La salle est finie quand tous les survivants sont sortis
    function verifierSalle(partie) {
        if (partie.etat != 'jeu' && partie.etat != 'entree') return;
        const survivants = vivants(partie);
        if (!survivants.length) return perdre(partie);
        if (!survivants.every(({ sorti }) => sorti)) return;
        const entree = partie.etat == 'entree';
        partie.etat = 'pause';
        if (!entree) for (const joueur of survivants) {
            const gain = joueur.client.fxUser[10000 + BLIBLI] ? 2 : 1;
            joueur.salles++;
            gagner(joueur, gain);
        }
        aTous(partie, 1);
        minuter(partie, PAUSE, () => salleSuivante(partie));
    }
    function gagner(joueur, nombre) {
        joueur.jetons += nombre;
        jetons.ajouter(joueur.client.uid, 'donjon', nombre);
    }
    function interagir(partie, joueur) {
        if (!joueur.vie || joueur.sorti) return;
        if (partie.etat == 'entree' || partie.etat == 'jeu' && partie.salle.sortie) {
            joueur.sorti = true;
            aTous(partie, 9, [USER_ID, joueur.client.uid]);
            verifierSalle(partie);
        } else if (partie.etat == 'jeu' && partie.ennemis.every(({ boss, vie }) => !boss || vie <= 0)) ouvrirCoffre(partie);
    }
    // Coffre du boss : tout le monde a la meme chose
    function ouvrirCoffre(partie) {
        const gobelin = partie.joueurs.some(({ hero }) => hero.gobelin);
        const objets = Array.from({ length: gobelin ? 3 : 2 }, () => hasard([BANDAGE, BANDAGE, BANDAGE, POTION, POTION, 308, 310, 309, 311]));
        const noms = { [BANDAGE]: 'Bandage', [POTION]: 'Potion de vie', 308: 'Petit talisman de vie', 309: 'Gros talisman de vie', 310: 'Petit talisman de force', 311: 'Gros talisman de force' };
        const nombre = 5 + crypto.randomInt(4) + Math.min(partie.bossTues, 5) + (gobelin ? 5 : 0), bbl = gobelin ? 4 : 2;
        for (const joueur of vivants(partie)) {
            gagner(joueur, nombre);
            payer(joueur.client.uid, bbl);
            joueur.client.send(new SocketMessage(2, 13));
            for (const objet of objets) boutique.sac.ajouter(joueur.client.uid, objet, 1);
            joueur.sorti = true;
            envoyer(joueur.client, CANAL_JEU, 14, ['texte', [`${nombre} jetons Donjon`, `${bbl} Blabillons`, ...objets.map((objet) => noms[objet])].join('\n')]);
        }
        verifierSalle(partie);
    }

    // ---- Combat

    const actif = (joueur, nom) => joueur.effets.get(nom);
    function frapper(partie, joueur, message) {
        const passees = message.bitReadUnsignedInt(32), id = message.bitReadUnsignedInt(32), coup = message.bitReadUnsignedInt(32),
            tir = message.bitReadUnsignedInt(8) == 1, x = message.bitReadSignedInt(32), y = message.bitReadSignedInt(32), dos = message.bitReadBoolean();
        const ennemi = partie.ennemis[id - 1];
        if (partie.etat != 'jeu' || passees != partie.passees || !ennemi || ennemi.vie <= 0 || !joueur.vie || joueur.sorti) return;
        if (Date.now() - (joueur.coups.get(id) || 0) < 150) return;
        joueur.coups.set(id, Date.now());

        const { hero } = joueur, pouvoir = joueur.niveaux[CAPACITES.POUVOIR];
        let degats = hero.force + joueur.force + (actif(joueur, 'precision') ? 1 : 0);
        if (hero.dos && dos) degats *= 1.5;
        if (tir && hero == ELFE) degats *= 1 + pouvoir / 10;
        if (actif(joueur, 'charge')) degats *= 1.5 + pouvoir / 2;
        const critique = chance(5 + 3 * joueur.niveaux[CAPACITES.CRITIQUE] + (actif(joueur, 'ombres') ? 15 + 5 * pouvoir : 0));
        if (critique) degats *= 1.5 + joueur.niveaux[CAPACITES.BONUS_CRITIQUE] / 10;
        // un demi point de degats : une fois sur deux
        degats = Math.min(255, Math.floor(degats) + (chance((degats % 1) * 100) ? 1 : 0));
        ennemi.vie -= degats;
        aTous(partie, 5, [USER_ID, joueur.client.uid], [32, id], [32, coup], [8, degats], [-32, x], [-32, y], ['bool', critique]);
        if (ennemi.vie <= 0 && ennemi.boss) partie.bossTues++;
    }

    function blesser(partie, joueur, message) {
        const x = message.bitReadSignedInt(32), y = message.bitReadSignedInt(32);
        message.bitReadUnsignedInt(8); // contact, terrain ou projectile
        let degats = Math.max(1, Math.min(FORCE_MAX, message.bitReadUnsignedInt(8)));
        if (partie.etat != 'jeu' || !joueur.vie || joueur.sorti || Date.now() - joueur.touche < INVULNERABLE - 200 || actif(joueur, 'invincible')) return;
        const { uid } = joueur.client;
        joueur.touche = Date.now();
        const esquive = chance(5 * joueur.niveaux[CAPACITES.ESQUIVE]);
        const bouclier = actif(joueur, 'bouclier');
        if (esquive) degats = 0;
        else if (bouclier) {
            const absorbe = Math.min(degats, bouclier.valeur);
            degats -= absorbe;
            bouclier.valeur -= absorbe;
            if (bouclier.valeur < 1) finirEffet(joueur, 'bouclier');
            else envoyerEffet(joueur, bouclier, 2);
        }
        aTous(partie, 6, [USER_ID, uid], [-32, x], [-32, y], [8, degats], [8, 0], ['bool', esquive]);
        setTimeout(() => parties.has(partie.numero) && aTous(partie, 7, [USER_ID, uid]), INVULNERABLE).unref();
        if (!degats) return;
        joueur.vie = Math.max(0, joueur.vie - degats);
        if (!joueur.vie) return mourir(partie, joueur);
        aTous(partie, 8, [8, joueur.vie], [USER_ID, uid]);
    }
    function mourir(partie, joueur) {
        joueur.vie = 0;
        finirEffets(joueur);
        aTous(partie, 8, [8, 0], [USER_ID, joueur.client.uid]);
        aTous(partie, 9, [USER_ID, joueur.client.uid]); // le cache et l'empeche de bouger
        verifierSalle(partie);
    }
    function perdre(partie) {
        if (partie.etat == 'fini') return;
        partie.etat = 'fini';
        aTous(partie, 12);
        minuter(partie, 4000, () => {
            for (const joueur of [...partie.joueurs]) quitter(joueur, true);
        });
    }
    function soigner(partie, joueur, coeurs) {
        const avant = joueur.vie;
        joueur.vie = Math.min(joueur.vieMax, joueur.vie + coeurs);
        for (const { client } of partie.joueurs) envoyer(client, CANAL_JEU, 13, [USER_ID, joueur.client.uid], [8, joueur.vie], [8, joueur.vieMax], [8, avant], [8, 0]);
    }

    // ---- Pouvoirs speciaux

    // action : 0 fin, 1 debut, 2 changement
    const envoyerEffet = (joueur, { numero, source, type, fin, valeur }, action) => aTous(joueur.client.data.DONJON, 11, [2, action], [32, numero],
        [USER_ID, joueur.client.uid], [USER_ID, source == joueur ? 0 : source.client.uid], [8, type], [8, 0], [32, fin], [16, 0], [-16, Math.floor(valeur)]);
    function donnerEffet(joueur, nom, source, type, duree, valeur = 0) {
        finirEffet(joueur, nom);
        dernierEffet = dernierEffet % 5000 + 1;
        const recu = { numero: dernierEffet, source, type, fin: duree ? secondes() + duree : 0, valeur };
        joueur.effets.set(nom, recu);
        envoyerEffet(joueur, recu, 1);
        if (duree) recu.horloge = setTimeout(() => finirEffet(joueur, nom), duree * 1000).unref();
    }
    function finirEffet(joueur, nom) {
        const recu = joueur.effets.get(nom);
        if (!recu) return;
        clearTimeout(recu.horloge);
        joueur.effets.delete(nom);
        if (joueur.client.data.DONJON) envoyerEffet(joueur, recu, 0);
    }
    const finirEffets = (joueur) => [...joueur.effets.keys()].forEach((nom) => finirEffet(joueur, nom));

    function pouvoirSpecial(partie, joueur, message) {
        const type = message.bitReadUnsignedInt(8), proches = [];
        while (message.bitReadBoolean() && proches.length < INVITES_MAX) {
            const uid = message.bitReadUnsignedInt(USER_ID), proche = partie.joueurs.find(({ client }) => client.uid == uid);
            if (proche && proche != joueur && proche.vie && !proche.sorti && !proches.includes(proche)) proches.push(proche);
        }
        if (partie.etat != 'jeu' || !joueur.vie || joueur.sorti || joueur.utilises >= joueur.pouvoirs) return;
        joueur.utilises++;
        const listeProches = proches.flatMap(({ client }) => [['bool', true], [USER_ID, client.uid]]);
        aTous(partie, 10, [USER_ID, joueur.client.uid], [8, type], ...listeProches, ['bool', false]);

        const niveau = joueur.niveaux[CAPACITES.POUVOIR], { pouvoir } = joueur.hero;
        if (pouvoir == 'feu') {
            donnerEffet(joueur, 'feu', joueur, EFFET.AUTRE, 10 + niveau);
            for (const proche of proches) if (proche.utilises) envoyerEtat(partie, proche);
        } else if (pouvoir == 'precision') {
            for (const proche of proches) donnerEffet(proche, 'precision', joueur, EFFET.FORCE, 20);
        } else if (pouvoir == 'bouclier') {
            donnerEffet(joueur, 'invincible', joueur, EFFET.INVINCIBLE, 4);
            for (const protege of [joueur, ...proches]) donnerEffet(protege, 'bouclier', joueur, EFFET.BOUCLIER, 0, 1 + niveau / 2);
        } else if (pouvoir == 'soin') {
            const soin = 1 + niveau / 5, coeurs = Math.floor(soin) + (chance((soin % 1) * 100) ? 1 : 0);
            for (const blesse of [joueur, ...proches]) soigner(partie, blesse, coeurs);
        } else { // rodeur et damne
            donnerEffet(joueur, pouvoir, joueur, EFFET.VITESSE, 8, 30);
            for (const proche of proches) donnerEffet(proche, 'vitesse', joueur, EFFET.VITESSE, 8, 30);
        }
    }

    // ---- Objets

    function utiliserObjet(partie, joueur, message) {
        const objet = message.bitReadUnsignedInt(32) - 10000, { client } = joueur;
        if (!joueur.vie || joueur.sorti || !['jeu', 'entree'].includes(partie.etat)) return;
        if (objet == POTION || objet == BANDAGE) {
            if (joueur.vie >= joueur.vieMax) return client.sendMsg('Tu as déjà toute ta vie !');
            if (!boutique.sac.retirer(client.uid, objet, 1)) return;
            soigner(partie, joueur, objet == POTION ? joueur.vieMax : 1);
        } else if (TALISMANS[objet]) {
            const { vie = 0, force = 0 } = TALISMANS[objet], genre = vie ? 'vie' : 'force';
            if (joueur.talismans.has(genre)) return client.sendMsg('Tu portes déjà un talisman de ce type.');
            if (!boutique.sac.retirer(client.uid, objet, 1)) return;
            joueur.talismans.add(genre);
            joueur.force += force;
            joueur.vieMax = Math.min(COEURS_MAX, joueur.vieMax + vie);
            if (vie) soigner(partie, joueur, vie);
        } else return;
        effet(client, FX_OBJETS, objet, [], true);
    }

    // ---- Depart d'un joueur

    // retour : le ramener a l'entree du donjon
    function quitter(joueur, retour) {
        const { client } = joueur, partie = client.data.DONJON;
        if (!partie) return;
        finirEffets(joueur);
        partie.joueurs = partie.joueurs.filter((autre) => autre != joueur);
        db.prepare('INSERT INTO donjon_scores VALUES (@uid, 1, @salles, @boss) ON CONFLICT (uid) DO UPDATE SET parties = parties + 1, record = MAX(record, @salles), boss = boss + @boss')
            .run({ uid: client.uid, salles: joueur.salles, boss: partie.bossTues });
        if (joueur.jetons) envoyer(client, CANAL_JEU, 15, [32, joueur.jetons]);
        delete client.data.DONJON;
        client.mainUser.skinId = joueur.skin;
        if (retour) client.teleporterDeForce(ENTREE);
        if (!partie.joueurs.length) {
            clearTimeout(partie.horloge);
            parties.delete(partie.numero);
            return;
        }
        if (partie.etat == 'chargement' && partie.joueurs.every(({ pret }) => pret)) demarrerSalle(partie);
        verifierSalle(partie);
    }

    // ---- Journal du heros

    function journal(client, message) {
        const action = message.bitReadUnsignedInt(3), reponse = client.getChannel(message.bitReadUnsignedInt(GlobalProperties.BIT_CHANNEL_ID));
        if (client.data.DONJON || !boutique.sac.nombre(client.uid, JOURNAL)) return;
        const reste = () => Math.min(65535, (jetons.lire(client.uid).donjon || { reste: 0 }).reste);
        const lus = niveaux(client.uid);
        reponse.bitWriteUnsignedInt(3, action);
        if (action == 0) {
            const p = new SocketMessage();
            lus.forEach((niveau, capacite) => ecrire(p, [[8, capacite], [8, 1], [8, niveau]]));
            reponse.bitWriteBinaryData(p);
        } else if (action == 1) {
            const capacite = message.bitReadUnsignedInt(8);
            const fait = capacite < lus.length && lus[capacite] < NIVEAU_MAX && jetons.retirer(client.uid, 'donjon', prixNiveau(lus[capacite] + 1));
            if (fait) db.prepare('INSERT INTO donjon_journal VALUES (?, ?, 1) ON CONFLICT (uid, capacite) DO UPDATE SET niveau = niveau + 1').run(client.uid, capacite);
            ecrire(reponse, fait ? [['bool', true], [8, capacite], [16, reste()]] : [['bool', false]]);
        } else if (action == 2) {
            const total = prixTotal(lus), fait = total > 0 && boutique.depenser(client.uid, PRIX_REMISE_A_ZERO);
            if (fait) {
                db.prepare('DELETE FROM donjon_journal WHERE uid = ?').run(client.uid);
                jetons.rendre(client.uid, 'donjon', total);
                client.send(new SocketMessage(2, 13));
            }
            ecrire(reponse, fait ? [['bool', true], [16, reste()]] : [['bool', false]]);
        } else if (action == 3) reponse.bitWriteUnsignedInt(16, reste());
        client.send(reponse);
    }

    // Clic sur l'icone du blibli esprit
    function appelerBlibli(client, message) {
        if (!boutique.sac.nombre(client.uid, BLIBLI)) return;
        message.bitReadUnsignedInt(2);
        const sid = 10000 + BLIBLI, actif = !client.fxUser[sid], p = new SocketMessage();
        p.bitWriteUnsignedInt(5, message.bitReadUnsignedInt(5));
        const montre = client.writeUserFXChange(sid, { loc17: true, id: 6, sid, active: actif, data: [FX_OBJETS, BLIBLI, p], close: 1, map: true });
        if (actif) client.fxUser[sid] = [...montre, 0];
        else delete client.fxUser[sid];
    }

    return {
        // Message 8/6 du jeu
        recevoir(client, message) {
            const action = message.bitReadUnsignedInt(GlobalProperties.BIT_STYPE);
            if (action == 1) return ouvrirSalon(client);
            if (action == 5) return repondre(client, message);
            const salon = [...parties.values()].find((partie) => partie.hote == client && !partie.commencee);
            if (salon) {
                if (action == 2) fermerSalon(salon);
                else if (action == 3) commencer(salon);
                else if (action == 4) inviter(salon, message.bitReadUnsignedInt(USER_ID));
                else if (action == 7) retirerInvite(salon, message.bitReadUnsignedInt(USER_ID));
                return;
            }
            const partie = client.data.DONJON, joueur = joueurDe(client);
            if (!joueur || !joueur.arrive) return;
            if (action == 8) interagir(partie, joueur);
            else if (action == 9) accueillir(partie, joueur);
            else if (action == 10) {
                joueur.pret = true;
                if (partie.etat == 'chargement' && partie.joueurs.every(({ pret }) => pret)) minuter(partie, 500, () => demarrerSalle(partie));
            } else if (action == 11) quitter(joueur, true);
            else if (action == 12) frapper(partie, joueur, message);
            else if (action == 13) blesser(partie, joueur, message);
            else if (action == 14) pouvoirSpecial(partie, joueur, message);
            else if (action == 15) utiliserObjet(partie, joueur, message);
        },
        deconnecter(client) {
            const joueur = joueurDe(client);
            if (joueur) quitter(joueur, false);
            for (const partie of parties.values()) {
                if (partie.commencee) continue;
                if (partie.hote == client) fermerSalon(partie);
                else retirerInvite(partie, client.uid);
            }
        },
        arriver, journal, appelerBlibli,
        /** Meilleurs joueurs, pour le site */
        classement: () => db.prepare('SELECT users.ID, users.pseudo, record, boss, parties FROM donjon_scores JOIN users ON users.ID = uid WHERE record > 0 ORDER BY record DESC, boss DESC LIMIT 10').all()
    };
}

module.exports = setupDonjon;
