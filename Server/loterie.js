/*
 * Loterie : billets a 1 BBL, joues sur la page /boutique/loterie (le jeu y envoie depuis l'icone du billet).
 *
 * Un billet "Nxxx" fait gagner le Solid Tech du meme nom. Sa chance vaut 1 sur le prix du skin : jouer
 * coute en moyenne autant que l'acheter. Le billet Anniversaire fait gagner une cagnotte en BBL.
 */
const { randomInt } = require('crypto');
const { escapeHtml } = require('./profil.js');

const ANNIVERSAIRE = 239;
const CAGNOTTE = { depart: 500, max: 1800, chance: 2000 }; // la moitie des billets joues s'y ajoute
const ACHAT_MAX = 100, JEU_MAX = 1000;

const MESSAGES = {
    achat: ['succes', 'Tes billets sont dans ton sac. Bonne chance !'],
    perdu: ['info', 'Perdu ! Retente ta chance.'],
    argent: ['erreur', 'Tu n\'as pas assez de Blabillons.'],
    vide: ['erreur', 'Tu n\'as plus de billet de cette loterie.'],
    deja: ['info', 'Tu ne peux pas participer à cette loterie : tu possèdes déjà ce skin !'],
    inconnu: ['erreur', 'Cette loterie n\'existe pas.']
};

/**
 * @param db base de donnees (better-sqlite3)
 * @param payer change l'argent d'un compte, en base et en jeu
 */
function setupLoterie({ db, boutique, payer }) {
    const { sac, CATALOGUE, LOTERIE: SKINS } = boutique;
    const BILLETS = [ANNIVERSAIRE, ...Object.keys(SKINS).map(Number)];
    db.exec(`
        CREATE TABLE IF NOT EXISTS loterie_gagnants (id INTEGER PRIMARY KEY, uid INTEGER NOT NULL, billet INTEGER NOT NULL, gain TEXT NOT NULL, date INTEGER NOT NULL);
        CREATE TABLE IF NOT EXISTS loterie_cagnotte (id INTEGER PRIMARY KEY CHECK (id = 1), joues INTEGER NOT NULL);
        INSERT OR IGNORE INTO loterie_cagnotte VALUES (1, 0);
    `);
    const skinDe = (billet) => SKINS[billet] && db.prepare('SELECT id, name, color, montant FROM skins WHERE id = ?').get(SKINS[billet]);
    const chance = (billet) => billet == ANNIVERSAIRE ? CAGNOTTE.chance : Math.max(100, skinDe(billet).montant);
    const cagnotte = () => Math.min(CAGNOTTE.max, CAGNOTTE.depart + Math.floor(db.prepare('SELECT joues FROM loterie_cagnotte').get().joues / 2));
    const participe = (login, billet) => billet == ANNIVERSAIRE || !boutique.possedeSkin(login, SKINS[billet]);

    const acheter = db.transaction((user, billet, quantite) => {
        if (!BILLETS.includes(billet) || !Number.isInteger(quantite) || quantite < 1 || quantite > ACHAT_MAX) return 'inconnu';
        if (!participe(user.login, billet)) return 'deja';
        if (!boutique.depenser(user.ID, CATALOGUE[billet].prix * quantite)) return 'argent';
        sac.ajouter(user.ID, billet, quantite);
        return 'achat';
    });

    // Joue des billets jusqu'au premier gagnant. Les suivants restent dans le sac
    const jouer = db.transaction((user, billet, quantite) => {
        if (!BILLETS.includes(billet) || !Number.isInteger(quantite) || quantite < 1) return 'inconnu';
        if (!participe(user.login, billet)) return 'deja';
        const max = Math.min(quantite, JEU_MAX, sac.nombre(user.ID, billet)), sur = chance(billet);
        if (!max) return 'vide';
        let joues = 0, gagne = false;
        while (joues < max && !gagne) {
            joues++;
            gagne = randomInt(sur) == 0;
        }
        sac.retirer(user.ID, billet, joues);
        if (billet == ANNIVERSAIRE) db.prepare('UPDATE loterie_cagnotte SET joues = joues + ?').run(joues);
        if (!gagne) return 'perdu';
        let gain;
        if (billet == ANNIVERSAIRE) {
            gain = cagnotte() + ' BBL';
            payer(user.ID, cagnotte());
            db.prepare('UPDATE loterie_cagnotte SET joues = 0').run();
        } else {
            gain = skinDe(billet).name;
            boutique.donnerSkin(user.login, SKINS[billet]);
        }
        db.prepare('INSERT INTO loterie_gagnants (uid, billet, gain, date) VALUES (?, ?, ?, ?)').run(user.ID, billet, gain, Date.now());
        return 'gagne';
    });

    function setupSite(app, { joueur, envoyer, bloc, nombre, onglets, imageSkin, BAS_DE_PAGE }) {
        app.get('/boutique/loterie', (req, res) => {
            const user = joueur(req);
            const dernier = db.prepare('SELECT gain FROM loterie_gagnants WHERE uid = ? ORDER BY id DESC').get(user ? user.ID : 0);
            const message = req.query.m == 'gagne' && dernier ? ['succes', `<strong>GAGNÉ !!</strong> Tu remportes : ${escapeHtml(dernier.gain)} !`]
                : typeof req.query.m == 'string' && Object.hasOwn(MESSAGES, req.query.m) ? MESSAGES[req.query.m] : null;
            const lignes = BILLETS.map((billet) => {
                const skin = skinDe(billet), possedes = user ? sac.nombre(user.ID, billet) : 0;
                const champs = `<input type="hidden" name="billet" value="${billet}">`;
                const action = !user ? '<a class="attention" href="/connexion">Connecte-toi pour jouer</a>'
                    : !participe(user.login, billet) ? '<img src="/img/ok.gif" alt=""><br>Tu possèdes déjà ce skin'
                        : `<form method="post" action="/boutique/loterie/achat">${champs}<label class="lots">Billets <input type="number" name="quantite" value="10" min="1" max="${ACHAT_MAX}"></label>
                            <button class="bouton violet">Acheter</button></form>
                        <small>Tu en as ${nombre(possedes)}</small>
                        ${possedes ? `<form method="post" action="/boutique/loterie/jouer">${champs}<button class="bouton rose" name="quantite" value="1">En jouer un</button>
                            <button class="bouton rose" name="quantite" value="${JEU_MAX}">Tout jouer</button></form>` : ''}`;
                return `<tr id="billet-${billet}"><td class="image">${skin ? imageSkin(skin) : `<img src="/img/objets/${billet}.jpg" alt="" width="80" height="80">`}</td>
                    <td><strong>${escapeHtml(CATALOGUE[billet].nom)}</strong>
                        <p>À gagner : <strong>${skin ? escapeHtml(skin.name) : `${nombre(cagnotte())} BBL`}</strong>${skin ? '' : ' (la cagnotte grossit à chaque billet joué)'}.</p>
                        <p>${nombre(CATALOGUE[billet].prix)} BBL le billet, 1 chance sur ${nombre(chance(billet))}.</p></td>
                    <td class="action">${action}</td></tr>`;
            }).join('');
            const gagnants = db.prepare('SELECT users.pseudo, gain, date FROM loterie_gagnants JOIN users ON users.ID = uid ORDER BY loterie_gagnants.id DESC LIMIT 10').all();
            envoyer(req, res, {
                user, titre: 'Loterie', actif: '/boutique',
                contenu: (message ? `<div class="alerte ${message[0]}">${message[1]}</div>` : '') + bloc('violet', 'boutique', 'Loterie', `
                    <div class="tete-boutique"><div><h3>La loterie des Blablas</h3>${onglets('/boutique/loterie')}
                        <p>Un billet, un tirage : le résultat est immédiat. Un billet gagnant arrête le tirage et te laisse les autres.</p></div></div>
                    <table class="skins objets">${lignes}</table>
                    <h3>Derniers gagnants</h3>
                    ${gagnants.length ? `<ul class="etoiles">${gagnants.map(({ pseudo, gain, date }) => `<li><img src="/img/star.png" alt=""> <strong>${escapeHtml(pseudo)}</strong> a gagné ${escapeHtml(gain)} le ${new Date(date).toLocaleDateString('fr-FR')}</li>`).join('')}</ul>` : '<p>Personne n\'a encore gagné. À toi de jouer !</p>'}${BAS_DE_PAGE}`)
            });
        });
        const action = (faire) => (req, res) => {
            const user = joueur(req);
            if (!user) return res.redirect('/connexion');
            const resultat = faire(user, Number(req.body.billet), Number(req.body.quantite));
            boutique.actualiser(user.ID);
            res.redirect('/boutique/loterie?m=' + resultat);
        };
        app.post('/boutique/loterie/achat', action(acheter));
        app.post('/boutique/loterie/jouer', action(jouer));
    }

    return { BILLETS, setupSite };
}

module.exports = setupLoterie;
