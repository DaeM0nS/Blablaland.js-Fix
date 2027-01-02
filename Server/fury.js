/*
 * Tournament Fury : chacun pour soi, dans tout le troisieme univers (fichier d'effet 13).
 *
 * Un joueur entre dans la partie des qu'il choisit une arme. Le jeu calcule les trajectoires, et
 * c'est le joueur touche qui l'annonce : le serveur verifie que le tir a bien eu lieu, puis tient
 * les comptes (vie, munitions, frags). Regles : https://github.com/blablalandeu/site, aide du jeu.
 */
const SocketMessage = require('./blablaland/client/SocketMessage.js');
const GlobalProperties = require('./blablaland/bbl/GlobalProperties.js');

const FX = 13, UNIVERS = 2;
const CARTES_INTERDITES = [10, 499]; // prison et donjon

// Objets du fichier d'effet
const JOUEUR = 1, MESSAGE = 2, BONUS = 3, TIR = 100, FLAMME = 200;
const SID_JOUEUR = 131, SID_GLACE = 132;
// Armes, dans l'ordre du jeu
const LASER = 6, C4 = 5, INCENDIAIRE = 7, CITROUILLE = 8, GLACE = 10, SANS_ARME = -1;
/*
 * degats : au centre de l'explosion, ou a chaque coup. munitions : dans un bonus. chance : de tomber
 * sur ce bonus. cadence : millisecondes entre deux tirs. L'aide d'origine ne donne pas de chiffres.
 */
const ARMES = {
    1: { nom: 'Bazooka', degats: 45, munitions: 5, chance: 20, cadence: 400, explose: true },
    2: { nom: 'Blaster', degats: 35, munitions: 8, chance: 18, cadence: 300 },
    3: { nom: 'Fusion', degats: 95, munitions: 1, chance: 4, cadence: 1000, explose: true },
    4: { nom: 'Jouet', degats: 40, munitions: 5, chance: 10, cadence: 400, explose: true },
    [C4]: { nom: 'C4', degats: 60, munitions: 5, chance: 12, cadence: 250, explose: true },
    [LASER]: { nom: 'Laser', degats: 15, cadence: 150 },
    [INCENDIAIRE]: { nom: 'Firewaller', degats: 25, munitions: 4, chance: 10, cadence: 500, explose: true },
    [CITROUILLE]: { nom: 'Pumkins Launcher', degats: 80, munitions: 2, chance: 5, cadence: 800, explose: true },
    9: { nom: 'Foudre', degats: 25, munitions: 8, chance: 12, cadence: 300 },
    [GLACE]: { nom: 'Rayon de glace', degats: 8, munitions: 10, chance: 9, cadence: 300 }
};
const PACK_DE_VIE = 0, CHANCE_VIE = 25;
const RECHARGE_LASER = 2000, LASER_MINIMUM = 0.25; // part de ses degats quand il est a plat
const DEGATS_FLAMME = 12, DUREE_FLAMME = 5000, ECART_FLAMMES = 40;
const REDUCTION_BOUCLIER = 0.7;
const C4_MAX = 20; // par carte, comme dans le jeu

const VIE = 100, FANTOME = 10 * 1000;
const DERNIER_COUP = 30 * 1000; // pour gagner le frag de quelqu'un qui part
const TIR_VALABLE = 15 * 1000; // un projectile a eu le temps d'arriver
const BONUS_MAX = 3, INTERVALLE_BONUS = 12 * 1000;
const POINTS_FRAG = 10, POINTS_MORT = -2, USURE = 0.9; // le score perd 10 % par jour
const CHANCE_CADEAU = 1 / 3; // pour chaque mort par citrouille

const hasard = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
const jourActuel = () => Math.floor(Date.now() / 86400000);

/**
 * @param db base de donnees (better-sqlite3)
 */
function setupFury({ db }) {
    db.exec('CREATE TABLE IF NOT EXISTS fury_scores (uid INTEGER PRIMARY KEY, score REAL NOT NULL DEFAULT 0, frags INTEGER NOT NULL DEFAULT 0, morts INTEGER NOT NULL DEFAULT 0, jour INTEGER NOT NULL)');
    const joueurs = new Map(); // client -> etat de sa partie
    const cartes = new Map(); // carte -> { bonus, charges, prochain }
    let dernierEffet = 0;

    const nouveauSid = () => 55001 + (dernierEffet = (dernierEffet + 1) % 5000); // numeros que le reste du jeu n'utilise pas
    const enJeu = (etat) => !!etat && etat.commence && !etat.mort;
    const parUid = (uid) => [...joueurs.values()].find(({ client }) => client.uid == uid);
    function carteDe(id) {
        if (!cartes.has(id)) cartes.set(id, { bonus: new Map(), charges: [], prochain: 0 });
        return cartes.get(id);
    }
    function message(...valeurs) {
        const p = new SocketMessage();
        for (const [taille, valeur] of valeurs) {
            if (taille == 'bool') p.bitWriteBoolean(valeur);
            else if (taille < 0) p.bitWriteSignedInt(-taille, valeur);
            else p.bitWriteUnsignedInt(taille, valeur);
        }
        return p;
    }
    const heure = () => [[32, Math.floor(Date.now() / 1000)], [10, Date.now() % 1000]];

    // ---- Effets envoyes au jeu

    function envoyerEtat({ client, commence, mort, arme, vie }) {
        const donnees = message(['bool', commence], ['bool', mort], [-5, mort ? SANS_ARME : arme], [8, vie]);
        const ecrit = client.writeUserFXChange(SID_JOUEUR, { loc17: true, id: 6, sid: SID_JOUEUR, active: true, data: [FX, JOUEUR, donnees], map: true });
        client.fxUser[SID_JOUEUR] = [...ecrit, 0]; // pour ceux qui arrivent sur la carte
    }
    // cible : "carte", "lui" ou "autres"
    function signaler({ client }, cible, ...valeurs) {
        const sid = nouveauSid();
        client.writeUserFXChange(sid, { loc17: true, id: 6, sid, active: true, data: [FX, MESSAGE, message(...valeurs)], map: cible != 'lui', autres: cible == 'autres' });
    }
    function effetCarte(client, objet, donnees, { duree, garder, carte = client.mapId }) {
        const effet = { id: 5, sid: nouveauSid(), active: true, data: [FX, objet, donnees], map: true };
        let numero;
        if (garder) numero = client.writeMapFXChange(effet, carte);
        else client.fxManager.writeMapFXChange(client, effet, carte);
        const retirer = () => {
            if (garder) client.map.maps[carte].delete(numero);
            client.fxManager.writeMapFXChange(client, { ...effet, active: false, close: 0 }, carte);
        };
        if (duree) setTimeout(retirer, duree).unref();
        return { sid: effet.sid, retirer };
    }
    function arreterGlace(etat) {
        if (!etat.glace) return;
        etat.glace = false;
        etat.client.writeUserFXChange(SID_GLACE, { loc17: true, id: 6, sid: SID_GLACE, active: false, data: [FX, TIR + GLACE, new SocketMessage()], close: 0, map: true });
    }

    // ---- Points

    const lireScore = db.prepare('SELECT * FROM fury_scores WHERE uid = ?');
    const ecrireScore = db.prepare('INSERT OR REPLACE INTO fury_scores (uid, score, frags, morts, jour) VALUES (@uid, @score, @frags, @morts, @jour)');
    const scoreActuel = ({ score, jour }) => score * USURE ** (jourActuel() - jour);
    function compter(uid, frags, morts) {
        const ligne = lireScore.get(uid) || { uid, score: 0, frags: 0, morts: 0, jour: jourActuel() };
        ecrireScore.run({
            uid, jour: jourActuel(), frags: ligne.frags + frags, morts: ligne.morts + morts,
            score: Math.max(0, scoreActuel(ligne) + frags * POINTS_FRAG + morts * POINTS_MORT)
        });
    }

    // ---- Vie et mort

    // Citrouille d'Halloween : un cadeau tombe parfois du ciel, comme ceux que le jeu distribue
    function lacherCadeau(client) {
        const carte = client.map.maps[client.mapId], sid = carte.objectPid;
        const donnees = message(...heure(), [8, 1], ['bool', false]);
        const numero = client.writeMapFXChange({ id: 5, sid, active: true, data: [7, 1, donnees], map: true, close: 1 });
        carte.data.KDO = carte.data.KDO || {};
        carte.data.KDO[sid] = [numero, 1, 200, false, 'La citrouille'];
    }
    function mourir(etat, tueur, arme) {
        const { client } = etat;
        Object.assign(etat, { mort: true, vie: 0, coup: null });
        arreterGlace(etat);
        envoyerEtat(etat);
        compter(client.uid, 0, 1);
        if (tueur && tueur != etat) {
            compter(tueur.client.uid, 1, 0);
            tueur.client.sendMsg(`Tu as mis ${client.pseudo} à terre !`);
            client.sendMsg(`${tueur.client.pseudo} t'a mis à terre. Retour au combat dans 10 secondes.`);
            if (arme == CITROUILLE && Math.random() < CHANCE_CADEAU) lacherCadeau(client);
        } else client.sendMsg('Tu es à terre. Retour au combat dans 10 secondes.');
        etat.reveil = setTimeout(() => {
            Object.assign(etat, { mort: false, vie: VIE });
            envoyerEtat(etat);
        }, FANTOME);
        etat.reveil.unref();
    }
    function toucher(etat, tireur, degats, arme) {
        if (etat.client.data.SHIELD) degats *= REDUCTION_BOUCLIER;
        degats = Math.round(degats);
        if (degats < 1) return;
        etat.vie = Math.max(0, etat.vie - degats);
        if (tireur != etat) etat.coup = { tireur, quand: Date.now() };
        signaler(etat, 'carte', [5, 3], [-16, degats]);
        if (etat.vie) envoyerEtat(etat);
        else mourir(etat, tireur, arme);
    }

    // ---- Actions du joueur

    function choisirArme(etat, arme) {
        const { client } = etat;
        if (etat.mort || arme != SANS_ARME && arme != LASER && !(arme in etat.munitions)) return;
        if (arme != SANS_ARME && CARTES_INTERDITES.includes(client.mapId)) return;
        if (arme != GLACE) arreterGlace(etat);
        etat.arme = arme;
        if (arme != SANS_ARME && !etat.commence) {
            etat.commence = true;
            etat.vie = VIE;
        }
        envoyerEtat(etat);
    }
    function tirer(etat, lire) {
        const { client } = etat, maintenant = Date.now();
        const arme = lire.bitReadSignedInt(5), reglage = ARMES[arme];
        if (!enJeu(etat) || !reglage || arme != etat.arme || CARTES_INTERDITES.includes(client.mapId)) return;
        const poser = arme != C4 || lire.bitReadBoolean(); // sinon il fait exploser ses charges
        const position = [[GlobalProperties.BIT_USER_ID, client.uid]], xy = [[-16, lire.bitReadSignedInt(16)], [-16, lire.bitReadSignedInt(16)]];
        const depuis = maintenant - (etat.tirs[arme] || 0);
        if (depuis < reglage.cadence) return;

        const carte = carteDe(client.mapId);
        if (arme == C4 && !poser) {
            const siennes = carte.charges.filter((charge) => charge.etat == etat);
            if (!siennes.length) return;
            carte.charges = carte.charges.filter((charge) => charge.etat != etat);
            etat.tirs[C4] = maintenant;
            etat.explosions = siennes.length;
            effetCarte(client, TIR + C4, message(...position, ['bool', false], ['bool', true]), {});
            for (const charge of siennes) charge.retirer();
            return;
        }
        if (arme != LASER) {
            if (!etat.munitions[arme] || (arme == C4 && carte.charges.length >= C4_MAX)) return;
            etat.munitions[arme]--;
            signaler(etat, 'lui', [5, 2], [-5, arme], [16, etat.munitions[arme]]);
        }
        etat.tirs[arme] = maintenant;
        if (arme == LASER) etat.puissance = Math.min(1, Math.max(LASER_MINIMUM, depuis / RECHARGE_LASER));
        if (arme == C4) return void carte.charges.push({ etat, ...effetCarte(client, TIR + C4, message(...position, ['bool', true], ...xy), { garder: true }) });
        if (arme == GLACE) {
            arreterGlace(etat);
            etat.glace = true;
            client.writeUserFXChange(SID_GLACE, { loc17: true, id: 6, sid: SID_GLACE, active: true, data: [FX, TIR + GLACE, message(...position, ...xy)], map: true });
            return;
        }
        const couleur = arme == LASER ? [[10, lire.bitReadUnsignedInt(10)]] : [];
        const visee = [[8, lire.bitReadUnsignedInt(8)]], sens = [['bool', lire.bitReadBoolean()]];
        const donnees = message(...position, ...xy, ...couleur, ...visee, ...(reglage.explose ? heure() : []), ...sens);
        effetCarte(client, TIR + arme, donnees, { duree: reglage.explose ? TIR_VALABLE : 0 });
    }
    // Le jeu d'un joueur touche l'annonce lui-meme
    function touche(etat, lire) {
        const tireur = parUid(lire.bitReadUnsignedInt(GlobalProperties.BIT_USER_ID)), arme = lire.bitReadSignedInt(5), reglage = ARMES[arme];
        if (!enJeu(etat) || !tireur || !reglage || arme == GLACE || Date.now() - (tireur.tirs[arme] || 0) > TIR_VALABLE) return;
        if (tireur == etat && !reglage.explose) return;
        // chaque charge explose a part ; les autres tirs ne touchent qu'une fois
        const cle = tireur.client.uid + '/' + arme, tir = tireur.tirs[arme], dernier = etat.touches[cle];
        const nombre = dernier && dernier.tir == tir ? dernier.nombre + 1 : 1;
        if (nombre > (arme == C4 ? tireur.explosions || 0 : 1)) return;
        etat.touches[cle] = { tir, nombre };
        const part = reglage.explose ? lire.bitReadUnsignedInt(8) / 255 : arme == LASER ? tireur.puissance : 1;
        toucher(etat, tireur, reglage.degats * part, arme);
    }
    function ramasser(etat, sid) {
        const carte = carteDe(etat.client.mapId), bonus = carte.bonus.get(sid);
        if (!enJeu(etat) || !bonus) return;
        carte.bonus.delete(sid);
        bonus.retirer();
        if (bonus.genre == PACK_DE_VIE) {
            signaler(etat, 'carte', [5, 3], [-16, etat.vie - VIE]);
            etat.vie = VIE;
            return envoyerEtat(etat);
        }
        etat.munitions[bonus.genre] = (etat.munitions[bonus.genre] || 0) + ARMES[bonus.genre].munitions;
        signaler(etat, 'lui', [5, 2], [-5, bonus.genre], [16, etat.munitions[bonus.genre]]);
    }
    // La roquette incendiaire a touche le sol : les flammes restent un moment
    function allumer(etat, lire) {
        lire.bitReadUnsignedInt(GlobalProperties.BIT_FX_SID);
        const x = lire.bitReadSignedInt(16), y = lire.bitReadSignedInt(16), { client } = etat;
        const tir = etat.tirs[INCENDIAIRE];
        if (!tir || Date.now() - tir > TIR_VALABLE || etat.incendie == tir) return;
        etat.incendie = tir;
        for (const ecart of [-ECART_FLAMMES, 0, ECART_FLAMMES]) {
            effetCarte(client, FLAMME, message([GlobalProperties.BIT_USER_ID, client.uid], [-16, x + ecart], [-16, y]), { duree: DUREE_FLAMME, garder: true });
        }
    }
    // Brule au plus une fois par seconde
    function bruler(etat, uid) {
        const tireur = parUid(uid), maintenant = Date.now();
        if (!enJeu(etat) || !tireur || maintenant - (tireur.incendie || 0) > TIR_VALABLE + DUREE_FLAMME || maintenant - (etat.brulure || 0) < 900) return;
        etat.brulure = maintenant;
        toucher(etat, tireur, DEGATS_FLAMME, INCENDIAIRE);
    }

    // ---- Bonus poses sur les cartes ou l'on se bat

    function tirerBonus() {
        const genres = [[PACK_DE_VIE, CHANCE_VIE], ...Object.entries(ARMES).filter(([, { chance }]) => chance).map(([arme, { chance }]) => [Number(arme), chance])];
        let reste = Math.random() * genres.reduce((total, [, chance]) => total + chance, 0);
        return genres.find(([, chance]) => (reste -= chance) < 0)[0];
    }
    function poserBonus() {
        const vues = new Set();
        for (const etat of joueurs.values()) {
            const { client } = etat, carte = carteDe(client.mapId);
            if (!enJeu(etat) || vues.has(client.mapId) || CARTES_INTERDITES.includes(client.mapId)) continue;
            vues.add(client.mapId);
            if (carte.bonus.size >= BONUS_MAX) continue;
            const genre = tirerBonus(); // le jeu choisit la place d'apres le deuxieme nombre
            const effet = effetCarte(client, BONUS, message([4, genre], [32, hasard(1, 2000000000)]), { garder: true });
            carte.bonus.set(effet.sid, { genre, ...effet });
        }
    }
    setInterval(poserBonus, INTERVALLE_BONUS).unref();

    // ---- Arrivee et depart

    function quitter(client) {
        const etat = joueurs.get(client);
        if (!etat) return;
        joueurs.delete(client);
        clearTimeout(etat.reveil);
        for (const carte of cartes.values()) {
            for (const charge of carte.charges) if (charge.etat == etat) charge.retirer();
            carte.charges = carte.charges.filter((charge) => charge.etat != etat);
        }
        if (enJeu(etat) && etat.vie < VIE) {
            compter(client.uid, 0, 1);
            if (etat.coup && Date.now() - etat.coup.quand < DERNIER_COUP) {
                compter(etat.coup.tireur.client.uid, 1, 0);
                etat.coup.tireur.client.sendMsg(`${client.pseudo} a fui le combat : le frag est pour toi !`);
            }
        }
        client.writeUserFXChange(SID_JOUEUR, { loc17: true, id: 6, sid: SID_JOUEUR, active: false, data: [FX, JOUEUR, new SocketMessage()], close: 0, map: true });
    }

    return {
        /** Le joueur arrive sur une carte */
        arriver(client) {
            if (client.serverId != UNIVERS || client.isConsole) return;
            const etat = joueurs.get(client);
            if (etat) return arreterGlace(etat);
            if (!client.uid) return client.sendMsg('Tu dois être inscrit pour participer au Tournament Fury.');
            joueurs.set(client, { client, commence: false, mort: false, arme: SANS_ARME, vie: VIE, munitions: {}, tirs: {}, touches: {} });
            envoyerEtat(joueurs.get(client));
        },
        /** Message 8/3 du jeu */
        recevoir(client, lire) {
            const etat = joueurs.get(client), action = lire.bitReadUnsignedInt(GlobalProperties.BIT_STYPE);
            if (!etat) return;
            if (action == 1) signaler(etat, 'autres', [5, 1], ['bool', lire.bitReadBoolean()], ['bool', lire.bitReadBoolean()]);
            else if (action == 2) choisirArme(etat, lire.bitReadSignedInt(5));
            else if (action == 3) tirer(etat, lire);
            else if (action == 4) touche(etat, lire);
            else if (action == 5) ramasser(etat, lire.bitReadUnsignedInt(GlobalProperties.BIT_FX_SID));
            else if (action == 6) {
                if (lire.bitReadUnsignedInt(5)) arreterGlace(etat);
                else allumer(etat, lire);
            } else if (action == 7) {
                lire.bitReadUnsignedInt(5);
                bruler(etat, lire.bitReadUnsignedInt(GlobalProperties.BIT_USER_ID));
            }
        },
        /** Le rayon de glace a touche ce joueur : message 6/15 du fichier d'effet 42 */
        geler(client, lire) {
            const points = lire.bitReadUnsignedInt(32) / 100, tireur = parUid(lire.bitReadUnsignedInt(GlobalProperties.BIT_USER_ID));
            const etat = joueurs.get(client);
            if (!enJeu(etat) || !tireur || tireur == etat || !tireur.glace || Date.now() - (etat.gel || 0) < 300) return;
            etat.gel = Date.now();
            toucher(etat, tireur, Math.min(ARMES[GLACE].degats, points), GLACE);
        },
        quitter,
        /** Meilleurs joueurs, pour le site */
        classement: () => db.prepare('SELECT users.ID, users.pseudo, fury_scores.* FROM fury_scores JOIN users ON users.ID = uid').all()
            .map((ligne) => ({ ...ligne, score: Math.round(scoreActuel(ligne)) })).filter(({ score }) => score > 0)
            .sort((a, b) => b.score - a.score).slice(0, 10)
    };
}

module.exports = setupFury;
