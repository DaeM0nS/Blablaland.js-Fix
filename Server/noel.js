/*
 * Cadeaux de Noel : trois sapins (cartes 2, 13 et 127) en offrent un chacun, une fois par an.
 *
 * Les sapins se voient du 1er decembre au 6 janvier (site-web/data/map/<carte>/map.js, DecoNoel) ;
 * les cadeaux se prennent a partir du 24 decembre.
 */
const SAPINS = [2, 13, 127];
const XP_MINIMUM = 360; // annonce par la fenetre du jeu

// Etat de la fenetre du jeu
const FENETRE = { PATIENCE: 2, GAGNE: 3, DEJA_PRIS: 4, REFUS: 5 };
const CADEAUX = [
    { bbl: 50 }, { bbl: 100 }, { bbl: 200 },
    { objet: 245, nombre: 10, nom: '10 pioches' }, { objet: 255, nombre: 15, nom: '15 cubes' },
    { objet: 305, nombre: 3, nom: '3 potions de vie pour le donjon' }, { objet: 252, nombre: 1, nom: 'un catalyseur des mines' }
];

/**
 * @param db base de donnees (better-sqlite3)
 * @param payer change l'argent d'un compte, en base et en jeu
 */
function setupNoel(app, { db, boutique, payer }) {
    db.exec('CREATE TABLE IF NOT EXISTS cadeaux_noel (uid INTEGER NOT NULL, annee INTEGER NOT NULL, sapin INTEGER NOT NULL, PRIMARY KEY (uid, annee, sapin))');

    // Annee du Noel en cours, ou rien si ce n'est pas l'heure des cadeaux
    function noelEnCours(date = new Date()) {
        const mois = date.getMonth(), jour = date.getDate();
        if (mois == 11 && jour >= 24) return date.getFullYear();
        if (mois == 0 && jour <= 6) return date.getFullYear() - 1;
    }
    const prendre = db.transaction((user, sapin) => {
        const annee = noelEnCours();
        if (!user || user.xp < XP_MINIMUM) return { RESULT: FENETRE.REFUS };
        if (!annee || !SAPINS.includes(sapin)) return { RESULT: FENETRE.PATIENCE };
        if (!db.prepare('INSERT OR IGNORE INTO cadeaux_noel VALUES (?, ?, ?)').run(user.ID, annee, sapin).changes) return { RESULT: FENETRE.DEJA_PRIS };
        const { bbl, objet, nombre, nom } = CADEAUX[Math.floor(Math.random() * CADEAUX.length)];
        if (bbl) payer(user.ID, bbl);
        else boutique.sac.ajouter(user.ID, objet, nombre);
        return { RESULT: FENETRE.GAGNE, CADEAU: nom || bbl + ' Blabillons' };
    });

    app.post(['/scripts/chat/getMyCadeau.php', '/scripts//chat/getMyCadeau.php'], (req, res) => {
        const session = String(req.body.SESSION || '');
        const user = session.length >= 32 && db.prepare('SELECT ID, xp FROM users WHERE session = ?').get(session);
        const reponse = prendre(user, Number(req.body.SID));
        res.send(Object.entries(reponse).map(([cle, valeur]) => cle + '=' + encodeURIComponent(valeur)).join('&'));
        if (reponse.RESULT == FENETRE.GAGNE) boutique.actualiser(user.ID);
    });
}

module.exports = setupNoel;
