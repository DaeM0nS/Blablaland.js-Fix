/*
 * Jetons : gagnes dans les mini-jeux (pyramide, bataille navale, manoir, donjon, mine), ils
 * s'echangent contre des skins, des objets ou des BBL a la page /compte/jetons.
 */
const { escapeHtml } = require('./profil.js');
const { pouvoirs: CATALOGUE } = require('./pouvoirs.json');

const JEUX = {
    pyramide: { nom: 'Pyramide', jeton: 'Jetons Pyramide', image: 1, aide: 'Entre dans la pyramide et récupère les jetons que tu croises, à partir de la 2ème salle. À la sortie, plus tu as été rapide, plus tu en gagnes en plus.' },
    navale: { nom: 'Blablataille Navale', jeton: 'Jetons Blablataille Navale', image: 2, aide: 'Clique sur un blabla et invite-le à jouer. Le gagnant remporte 30 jetons, le perdant un par tir réussi. Une partie abandonnée ne rapporte rien.' },
    manoir: { nom: 'Manoir hanté', jeton: 'Jetons Clown', image: 4, aide: 'Traverse le manoir en chariot : les jetons ramassés sont à toi tout de suite, et chaque monstre touché en rapporte un si tu arrives vivant à la sortie.' },
    donjon: { nom: 'Donjon', jeton: 'Jetons Donjon', image: 5, aide: 'Parle à Morganne, à l\'entrée du donjon, seul ou à quatre. Chaque salle traversée rapporte un jeton, le double avec un esprit qui te suit.' },
    mysthoria: { nom: 'Mysthoriä', jeton: 'Jetons Mysthoriä', image: 3, aide: 'Achète des pioches et creuse un peu partout : tu y trouves des déchets à recycler dans la machine de la mine, des pouvoirs et des fragments.' }
};

// Skins qui ne s'obtiennent qu'avec des jetons : numero -> [jeu, prix, BBL en plus]
const SKINS = {
    546: ['pyramide', 450, 10], 547: ['pyramide', 450, 10], 550: ['navale', 450, 10],
    603: ['manoir', 450, 0], 629: ['donjon', 450, 10], 630: ['donjon', 450, 10]
};
// Objets : numero -> nom, jeu, prix en jetons et en BBL. Certains ne s'achetent qu'une fois
const OBJETS = {
    305: { nom: 'Potion de vie', aide: 'Rend toute ta vie.', jeu: 'donjon', jetons: 5, bbl: 2 },
    307: { nom: 'Bandage', aide: 'Rend un cœur.', jeu: 'donjon', jetons: 2, bbl: 1 },
    308: { nom: 'Petit talisman de vie', aide: '1 cœur de plus, pour une partie.', jeu: 'donjon', jetons: 5, bbl: 3 },
    309: { nom: 'Gros talisman de vie', aide: '2 cœurs de plus, pour une partie.', jeu: 'donjon', jetons: 10, bbl: 5 },
    310: { nom: 'Petit talisman de force', aide: '1 point de dégât de plus, pour une partie.', jeu: 'donjon', jetons: 5, bbl: 3 },
    311: { nom: 'Gros talisman de force', aide: '3 points de dégât de plus, pour une partie.', jeu: 'donjon', jetons: 10, bbl: 5 },
    304: { nom: 'Blibli esprit', aide: 'Double tes jetons quand il te suit dans le donjon.', jeu: 'donjon', jetons: 150, bbl: 1, unique: true },
    245: { nom: 'Pioche', aide: 'Sert une fois.', jeu: 'mysthoria', jetons: 0, bbl: 3 },
    252: { nom: 'Catalyseur', aide: 'Demandé par la machine de la mine.', jeu: 'mysthoria', jetons: 50, bbl: 0 }
};
for (const [id, { nom, jeton, prix, type, lot }] of Object.entries(CATALOGUE)) {
    if (jeton) OBJETS[id] = { nom, aide: lot > 1 ? `Par ${lot}.` : '', jeu: jeton[0], jetons: jeton[1], bbl: prix, nombre: lot, unique: type == 'unique' };
}
// Une fois par jour et par jeu
const COFFRE = { prix: 100, bbl: 10 };
const COFFRES = { donjon: { prix: 100, bbl: 11 }, mysthoria: { prix: 25, bbl: 160 } };
const coffreDe = (jeu) => COFFRES[jeu] || COFFRE;

const MESSAGES = {
    skin: ['succes', 'Félicitations, le skin est à toi ! Il t\'attend dans « Le changement de skin ».'],
    objet: ['succes', 'C\'est dans ton sac ! Tu le retrouves en jeu, dans tes pouvoirs.'],
    coffre: ['succes', 'Le coffre est ouvert : ses BBL sont sur ton compte !'],
    argent: ['erreur', 'Tu n\'as pas assez de Blabillons.'],
    jetons: ['erreur', 'Tu n\'as pas assez de jetons.'],
    deja: ['erreur', 'Tu possèdes déjà cet article.'],
    demain: ['erreur', 'Tu as déjà ouvert ce coffre aujourd\'hui. Reviens demain !'],
    inconnu: ['erreur', 'Cet article n\'existe pas.']
};

/**
 * @param db base de donnees (better-sqlite3)
 * @param payer change l'argent d'un compte, en base et en jeu
 * @param boutique skins et sac des joueurs (boutique.js)
 */
function setupJetons(app, { db, payer, boutique }) {
    db.exec(`
        CREATE TABLE IF NOT EXISTS jetons (uid INTEGER NOT NULL, jeu TEXT NOT NULL, reste INTEGER NOT NULL DEFAULT 0, total INTEGER NOT NULL DEFAULT 0, coffre TEXT, PRIMARY KEY (uid, jeu));
    `);
    const lire = (uid) => Object.fromEntries(db.prepare('SELECT jeu, reste, total, coffre FROM jetons WHERE uid = ?').all(uid).map((ligne) => [ligne.jeu, ligne]));
    const aujourdhui = () => new Date().toLocaleDateString('en-CA'); // AAAA-MM-JJ, heure du serveur

    function ajouter(uid, jeu, nombre) {
        if (!uid || nombre <= 0) return; // les touristes n'en gagnent pas
        db.prepare(`INSERT INTO jetons (uid, jeu, reste, total) VALUES (@uid, @jeu, @nombre, @nombre)
            ON CONFLICT (uid, jeu) DO UPDATE SET reste = reste + @nombre, total = total + @nombre`).run({ uid, jeu, nombre });
    }
    const retirer = (uid, jeu, nombre) => db.prepare('UPDATE jetons SET reste = reste - @nombre WHERE uid = @uid AND jeu = @jeu AND reste >= @nombre').run({ uid, jeu, nombre }).changes == 1;

    // Paie en jetons et en BBL. Renvoie l'erreur, ou rien si c'est paye
    function regler(user, jeu, prix, bbl) {
        if ((lire(user.ID)[jeu] || { reste: 0 }).reste < prix) return 'jetons';
        if (!boutique.depenser(user.ID, bbl)) return 'argent';
        if (prix) retirer(user.ID, jeu, prix);
    }

    const acheterSkin = db.transaction((user, id) => {
        const article = Object.hasOwn(SKINS, id) && SKINS[id];
        const skin = article && db.prepare('SELECT id, color FROM skins WHERE id = ?').get(id);
        if (!skin) return 'inconnu';
        if (boutique.possedeSkin(user.login, skin.id)) return 'deja';
        const erreur = regler(user, ...article);
        if (!erreur) boutique.donnerSkin(user.login, skin.id);
        return erreur || 'skin';
    });
    const acheterObjet = db.transaction((user, id) => {
        const objet = Object.hasOwn(OBJETS, id) && OBJETS[id];
        if (!objet) return 'inconnu';
        if (boutique.sac.illimite(user.ID, id) || objet.unique && boutique.sac.nombre(user.ID, id)) return 'deja';
        const erreur = regler(user, objet.jeu, objet.jetons, objet.bbl);
        if (!erreur) boutique.sac.ajouter(user.ID, Number(id), objet.nombre || 1);
        return erreur || 'objet';
    });
    const ouvrirCoffre = db.transaction((user, jeu) => {
        if (!Object.hasOwn(JEUX, jeu)) return 'inconnu';
        const compte = lire(user.ID)[jeu];
        if (compte && compte.coffre == aujourdhui()) return 'demain';
        if (!retirer(user.ID, jeu, coffreDe(jeu).prix)) return 'jetons';
        db.prepare('UPDATE jetons SET coffre = ? WHERE uid = ? AND jeu = ?').run(aujourdhui(), user.ID, jeu);
        payer(user.ID, coffreDe(jeu).bbl);
        return 'coffre';
    });

    const image = (jeu) => `<img class="jeton" src="/img/jetons/${JEUX[jeu].image}.png" alt="">`;
    // Prix d'un skin en jetons, ou null s'il est gratuit
    const prix = (id) => SKINS[id] ? { nombre: SKINS[id][1], texte: `${SKINS[id][1]} ${image(SKINS[id][0])} ${JEUX[SKINS[id][0]].jeton}${SKINS[id][2] ? ` et ${SKINS[id][2]} BBL` : ''}` } : null;
    const texte = (jeu, nombre) => `${nombre} ${image(jeu)} ${JEUX[jeu].jeton}`;
    const nomObjet = (id) => (OBJETS[id] || CATALOGUE[id]).nom;
    const cout = (jetons, bbl) => [jetons && jetons + ' jetons', bbl && bbl + ' BBL'].filter(Boolean).join(' + ');

    function setupSite({ joueur, envoyerCompte, bloc, nombre, imageSkin }) {
        app.get('/compte/jetons', (req, res) => {
            const user = joueur(req);
            if (!user) return res.redirect('/connexion');
            const comptes = lire(user.ID);
            const message = typeof req.query.m == 'string' && Object.hasOwn(MESSAGES, req.query.m) ? MESSAGES[req.query.m] : null;
            const possedes = new Set(db.prepare('SELECT skinid FROM skin WHERE login = ?').all(user.login).map((ligne) => ligne.skinid));

            const blocs = Object.entries(JEUX).map(([cle, jeu]) => {
                const { reste = 0, total = 0, coffre } = comptes[cle] || {};
                const skins = Object.entries(SKINS).filter(([, [nom]]) => nom == cle).map(([id, [, prix, bbl]]) => {
                    const skin = db.prepare('SELECT id, name, color FROM skins WHERE id = ?').get(id);
                    return skin && `<div>${imageSkin(skin)}<strong>${escapeHtml(skin.name)}</strong>
                        ${possedes.has(skin.id) ? '<small>Tu l\'as déjà</small>' : `<form method="post" action="/compte/jetons/skin"><input type="hidden" name="id" value="${skin.id}">
                            <button class="bouton rose"${reste < prix || user.bbl < bbl ? ' disabled' : ''}>${cout(prix, bbl)}</button></form>`}</div>`;
                }).filter(Boolean).join('');
                const objets = Object.entries(OBJETS).filter(([, objet]) => objet.jeu == cle).map(([id, objet]) => {
                    const illimite = boutique.sac.illimite(user.ID, id), possede = illimite || boutique.sac.nombre(user.ID, id);
                    return `<div><span class="coffre"><img src="/img/objets/${id}.jpg" alt=""></span><strong>${objet.nom}</strong>
                        <small>${objet.aide}${possede && !illimite && !objet.unique ? `<br>Tu en as ${nombre(possede)}` : ''}</small>
                        ${illimite || possede && objet.unique ? '<small><br>Tu l\'as déjà</small>' : `<form method="post" action="/compte/jetons/objet"><input type="hidden" name="id" value="${id}">
                            <button class="bouton rose"${reste < objet.jetons || user.bbl < objet.bbl ? ' disabled' : ''}>${cout(objet.jetons, objet.bbl)}</button></form>`}</div>`;
                }).join('');
                const caisse = `<div><span class="coffre"><img src="/img/picto_bbl.png" alt=""></span><strong>Coffre de ${coffreDe(cle).bbl} BBL</strong>
                    ${coffre == aujourdhui() ? '<small>Déjà ouvert aujourd\'hui</small>' : `<form method="post" action="/compte/jetons/coffre"><input type="hidden" name="jeu" value="${cle}">
                        <button class="bouton violet"${reste < coffreDe(cle).prix ? ' disabled' : ''}>${coffreDe(cle).prix} jetons</button></form>`}</div>`;
                return bloc('bleu', 'trophee', jeu.nom, `<div class="jetons">
                    <p>${image(cle)} Tu as <strong>${nombre(reste)}</strong> ${jeu.jeton}${total > reste ? ` (${nombre(total)} gagnés en tout)` : ''}.</p>
                    <p>${jeu.aide}</p><div class="recompenses">${skins}${objets}${caisse}</div></div>`);
            }).join('');
            envoyerCompte(req, res, user, {
                titre: 'Mes jetons', actif: '/compte/jetons',
                contenu: (message ? `<div class="alerte ${message[0]}">${message[1]}</div>` : '') + blocs
            });
        });
        const action = (faire) => (req, res) => {
            const user = joueur(req);
            if (!user) return res.redirect('/connexion');
            const resultat = faire(user, req.body);
            boutique.actualiser(user.ID);
            res.redirect('/compte/jetons?m=' + resultat);
        };
        app.post('/compte/jetons/skin', action((user, { id }) => acheterSkin(user, String(id))));
        app.post('/compte/jetons/objet', action((user, { id }) => acheterObjet(user, String(id))));
        app.post('/compte/jetons/coffre', action((user, { jeu }) => ouvrirCoffre(user, String(jeu))));
    }

    // Rend des jetons depenses : ils ne comptent pas dans le total gagne
    const rendre = (uid, jeu, nombre) => db.prepare('UPDATE jetons SET reste = reste + ? WHERE uid = ? AND jeu = ?').run(nombre, uid, jeu);

    return { ajouter, retirer, rendre, lire, prix, regler, texte, nomObjet, setupSite };
}

module.exports = setupJetons;
