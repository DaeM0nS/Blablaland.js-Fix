/*
 * Pouvoirs du jeu : vente a l'unite et en packs (/boutique/objets), et decompte a l'utilisation.
 *
 * Le catalogue est dans pouvoirs.json ; noms, prix et textes viennent de
 * https://github.com/blablalandeu/site. Trois sortes d'articles :
 *   unique    achete une fois, garde pour toujours (montures, bliblis, ballons...)
 *   quantite  vendu par lot, un de moins a chaque utilisation qui a marche
 *   temps     vendu en secondes, qui passent quand le pouvoir est allume
 * Ce que possede chaque joueur est dans son sac (boutique.js).
 */
const fs = require('fs');
const path = require('path');
const SocketMessage = require('./blablaland/client/SocketMessage.js');
const { escapeHtml } = require('./profil.js');

const { packs: PACKS } = JSON.parse(fs.readFileSync(path.join(__dirname, 'pouvoirs.json')));
const GENRES = { 6: 'Pouvoirs et objets', 4: 'Potions', 1: 'Montures', 2: 'Bliblis', 3: 'Maisons', 5: 'Mini-jeux' };
const DUREE_ILLIMITEE = 300; // secondes annoncees au jeu quand le pouvoir est illimite
const RESERVES = [58304]; // vendu contre des jetons (jetons.js) : seuls les anciens comptes le recoivent
const PAR_PAGE = 15;
const LOTS_MAX = 20;

const MESSAGES = {
    achat: ['succes', 'C\'est dans ton sac ! Tu le retrouves en jeu, dans tes pouvoirs.'],
    argent: ['erreur', 'Tu n\'as pas assez de Blabillons.'],
    jetons: ['erreur', 'Tu n\'as pas assez de jetons.'],
    deja: ['info', 'Tu possèdes déjà cet article. Tu n\'as rien payé.'],
    inconnu: ['erreur', 'Cet article n\'est pas en vente.']
};

/**
 * @param db base de donnees (better-sqlite3)
 * @param boutique sac des joueurs (boutique.js)
 * @param jetons gagnes dans les mini-jeux (jetons.js)
 */
function setupPouvoirs({ db, boutique, jetons }) {
    const { sac, CATALOGUE } = boutique;
    const objetDe = new Map(Object.entries(CATALOGUE).filter(([, { jeu }]) => jeu).map(([id, { jeu }]) => [jeu[2], Number(id)])); // numero dans le jeu -> objet

    const possede = (uid, objet) => sac.illimite(uid, objet) || sac.nombre(uid, objet) > 0;
    // Pouvoirs donnes sans les acheter : tout pour les anciens comptes, sinon seulement ce qui n'est pas en vente
    const offert = (uid, inventaire) => sac.ancien(uid) || !objetDe.has(Number(inventaire)) && !RESERVES.includes(Number(inventaire));

    // Fichier d'effet et numero d'un pouvoir, d'apres son numero dans le jeu
    const description = (inventaire) => objetDe.has(inventaire) ? [CATALOGUE[objetDe.get(inventaire)].jeu[0], objetDe.get(inventaire)] : null;

    // ---- Utilisation en jeu

    const durees = new WeakMap(); // joueur -> { objet: { debut, minuteur } } des pouvoirs a duree allumes

    // Secondes a annoncer au jeu
    const reste = (client, objet) => sac.illimite(client.uid, objet) ? DUREE_ILLIMITEE : sac.nombre(client.uid, objet);

    function eteindre(client, objet) {
        const packet = new SocketMessage(), data = new SocketMessage();
        data.bitWriteUnsignedInt(2, objet == 86 ? 2 : 0); // le jetpack aquatique attend 2, les autres un bit a faux
        packet.bitWriteUnsignedInt(32, CATALOGUE[objet].jeu[2]);
        packet.bitWriteBoolean(true);
        packet.bitWriteBinaryData(data);
        client.parsedEventMessage(6, 8, packet);
    }
    function decompter(client, objet) {
        const actifs = durees.get(client);
        const { debut, minuteur } = actifs[objet];
        clearTimeout(minuteur);
        delete actifs[objet];
        const passees = Math.min(sac.nombre(client.uid, objet), Math.ceil((Date.now() - debut) / 1000));
        sac.ajouter(client.uid, objet, -passees);
    }
    function surveiller(client, objet) {
        if (!durees.has(client)) durees.set(client, {});
        const actifs = durees.get(client);
        const attendre = (secondes) => setTimeout(() => {
            const encore = sac.nombre(client.uid, objet) - (Date.now() - actifs[objet].debut) / 1000;
            if (encore > 0) return void (actifs[objet].minuteur = attendre(encore)); // il en a rachete entre-temps
            eteindre(client, objet);
            if (actifs[objet]) decompter(client, objet);
            client.sendMsg(`${CATALOGUE[objet].nom} : ton temps est écoulé.`);
        }, Math.max(100, secondes * 1000));
        actifs[objet] = { debut: Date.now(), minuteur: attendre(sac.nombre(client.uid, objet)) };
    }

    /*
     * Entoure l'utilisation d'un pouvoir. client.usage est rempli par le jeu : actif devient vrai des qu'un
     * effet s'allume. Rien n'est retire si le jeu refuse, ou si le pouvoir etait deja allume.
     */
    function utiliser(client, message, suite) {
        const position = message.bitPosition;
        const inventaire = message.bitReadUnsignedInt(32);
        message.bitPosition = position;
        const objet = objetDe.get(inventaire);
        if (!objet) return suite(); // offert a tous, ou compte par son propre module
        const article = CATALOGUE[objet];
        const allume = !!client.fxUser[inventaire] || objet == 297 && !!client.data.NUAGE;
        const illimite = sac.illimite(client.uid, objet);
        if (!allume && !illimite && sac.nombre(client.uid, objet) < 1) {
            return client.sendMsg(`Tu n'as plus de « ${article.nom} ». Tu peux en acheter dans la boutique du site.`);
        }
        const precedent = client.usage;
        const usage = client.usage = { objet, avant: allume, actif: false };
        try {
            suite();
        } finally {
            client.usage = precedent;
            if (!illimite && article.type == 'quantite' && usage.actif && !usage.avant) sac.retirer(client.uid, objet, 1);
            if (!illimite && article.type == 'temps') {
                const enCours = durees.has(client) && durees.get(client)[objet], maintenant = !!client.fxUser[inventaire];
                if (maintenant && !enCours) surveiller(client, objet);
                else if (!maintenant && enCours) decompter(client, objet);
            }
        }
    }
    // Un pouvoir utilise par un autre (potion du lance-potions). false s'il n'y en a plus
    function prendre(client, objet) {
        if (!CATALOGUE[objet]) return false;
        if (sac.illimite(client.uid, objet) || sac.retirer(client.uid, objet, 1)) return true;
        client.sendMsg(`Tu n'as plus de « ${CATALOGUE[objet].nom} ».`);
        return false;
    }
    function quitter(client) {
        for (const objet of Object.keys(durees.get(client) || {})) decompter(client, objet);
    }

    // ---- Achats

    const enVente = (id) => Object.hasOwn(CATALOGUE, id) && CATALOGUE[id].vendu !== false;
    const acheter = db.transaction((user, id, lots) => {
        if (!enVente(id) || CATALOGUE[id].jeton || !Number.isInteger(lots) || lots < 1 || lots > LOTS_MAX) return 'inconnu';
        const { type, prix, lot, cadeaux = [] } = CATALOGUE[id];
        const unique = type == 'unique';
        if (sac.illimite(user.ID, id) || unique && sac.nombre(user.ID, id)) return 'deja';
        const nombre = unique ? 1 : lots;
        if (!boutique.depenser(user.ID, prix * nombre)) return 'argent';
        sac.ajouter(user.ID, id, lot * nombre);
        for (const [objet, quantite] of cadeaux) sac.ajouter(user.ID, objet, quantite * nombre);
        return 'achat';
    });
    const acheterPack = db.transaction((user, id) => {
        const pack = Object.hasOwn(PACKS, id) && PACKS[id];
        if (!pack) return 'inconnu';
        if (pack.contenu.every(([objet]) => sac.illimite(user.ID, objet))) return 'deja';
        const erreur = pack.jeton ? jetons.regler(user, ...pack.jeton, pack.prix) : boutique.depenser(user.ID, pack.prix) ? null : 'argent';
        if (erreur) return erreur;
        for (const [objet, quantite] of pack.contenu) sac.ajouter(user.ID, objet, quantite);
        return 'achat';
    });

    // ---- Page de la boutique

    function setupSite(app, { joueur, envoyer, bloc, nombre, onglets, pagination, BAS_DE_PAGE }) {
        const duree = (secondes) => secondes % 60 ? `${secondes} s` : `${secondes / 60} min`;
        const contenance = ({ type, lot }) => type == 'temps' ? duree(lot) : type == 'quantite' && lot > 1 ? `par ${lot}` : '';
        const nomDe = (objet) => CATALOGUE[objet] ? CATALOGUE[objet].nom : jetons.nomObjet(objet);
        const contenu = (liste) => liste.map(([objet, quantite]) => CATALOGUE[objet] && CATALOGUE[objet].type == 'temps'
            ? `${duree(quantite)} de ${escapeHtml(nomDe(objet))}` : `${quantite} ${escapeHtml(nomDe(objet))}`).join(', ');
        const cout = ({ prix, jeton }) => [jeton && jetons.texte(...jeton), prix && `${nombre(prix)} BBL`].filter(Boolean).join(' + ') || 'Gratuit';
        const image = (id) => `<img src="/img/objets/${id}.jpg" alt="" width="80" height="80" loading="lazy" onerror="this.onerror=null;this.src='/img/mystery.png'">`;
        const possession = (uid, id) => {
            if (sac.illimite(uid, id)) return 'Tu l\'as en illimité';
            const quantite = sac.nombre(uid, id);
            if (!quantite || CATALOGUE[id].type == 'unique') return quantite ? 'Tu l\'as déjà' : '';
            return CATALOGUE[id].type == 'temps' ? `Il t'en reste ${Math.floor(quantite / 60)} min ${quantite % 60} s` : `Tu en as ${nombre(quantite)}`;
        };
        const formulaire = (champs) => `<form method="post">${champs}<button class="bouton violet">Je prends !</button></form>`;
        const connexion = '<a class="attention" href="/connexion">Connecte-toi pour l\'obtenir</a>';

        const lignePack = (user) => ([id, pack]) => `<tr>
            <td class="image">${image(id)}</td>
            <td><strong>${escapeHtml(pack.nom)}</strong><p>${escapeHtml(pack.texte.replace(/Ce Pack contient.*/, ''))}</p><p>Contient : ${contenu(pack.contenu)}.</p></td>
            <td class="action"><strong class="prix">${cout(pack)}</strong><br>${!user ? connexion
                : pack.contenu.every(([objet]) => sac.illimite(user.ID, objet)) ? 'Tu as déjà tout en illimité'
                    : user.bbl < pack.prix ? 'Tu n\'as pas assez de Blabillons' : formulaire(`<input type="hidden" name="pack" value="${id}">`)}</td></tr>`;
        const ligneObjet = (user) => ([id, article]) => {
            const deja = user ? possession(user.ID, id) : '';
            const fini = user && (sac.illimite(user.ID, id) || article.type == 'unique' && deja);
            return `<tr id="objet-${id}">
            <td class="image">${image(id)}</td>
            <td><strong>${escapeHtml(article.nom)}</strong><p>${escapeHtml(article.texte)}</p>${article.cadeaux ? `<p>Offert avec : ${contenu(article.cadeaux)}.</p>` : ''}</td>
            <td class="action">${fini ? `<img src="/img/ok.gif" alt=""><br>${deja}` : `<strong class="prix">${cout(article)}</strong> <small>${contenance(article)}</small><br>`
                + (deja ? `<small>${deja}</small><br>` : '')
                + (!user ? connexion : article.jeton ? '<a class="bouton rose" href="/compte/jetons">Mes jetons</a>'
                    : user.bbl < article.prix ? 'Tu n\'as pas assez de Blabillons'
                        : formulaire(`<input type="hidden" name="id" value="${id}">` + (article.type == 'unique' ? '<input type="hidden" name="lots" value="1">'
                            : `<label class="lots">Lots <input type="number" name="lots" value="1" min="1" max="${LOTS_MAX}"></label>`)))}</td></tr>`;
        };

        app.get('/boutique/objets', (req, res) => {
            const user = joueur(req);
            const genre = Object.hasOwn(GENRES, req.query.genre) ? req.query.genre : null;
            const recherche = typeof req.query.recherche == 'string' ? req.query.recherche.trim().slice(0, 30) : '';
            const simple = (texte) => texte.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
            const articles = Object.entries(CATALOGUE).filter(([id, article]) => enVente(id) && (genre ? article.genre == genre : article.genre in GENRES) && simple(article.nom).includes(simple(recherche)));
            const packs = !genre && !recherche;
            const pages = Math.max(1, Math.ceil(articles.length / PAR_PAGE));
            const page = Math.min(pages, Math.max(1, parseInt(req.query.page) || 1));
            const lignes = packs ? Object.entries(PACKS).map(lignePack(user)) : articles.slice((page - 1) * PAR_PAGE, page * PAR_PAGE).map(ligneObjet(user));
            const liens = packs ? '' : pagination(page, pages, { ...(genre && { genre }), ...(recherche && { recherche }) }, '/boutique/objets');
            const message = typeof req.query.m == 'string' && Object.hasOwn(MESSAGES, req.query.m) ? MESSAGES[req.query.m] : null;
            const lien = (url, texte, actif) => `<li><img src="/img/star.png" alt=""> <a href="${url}"${actif ? ' class="actif"' : ''}>${texte}</a></li>`;
            envoyer(req, res, {
                user, titre: 'Pouvoirs et objets', actif: '/boutique',
                contenu: (message ? `<div class="alerte ${message[0]}">${message[1]}</div>` : '') + bloc('violet', 'boutique', packs ? 'Packs de pouvoirs' : genre ? GENRES[genre] : 'Pouvoirs et objets', `
                    <div class="tete-boutique"><img src="/img/objects-header.jpg" alt="" width="258" height="145">
                        <div><h3>Boutique des pouvoirs</h3>${onglets('/boutique/objets')}
                        <p>Montures, bliblis, potions, ballons, maisons... Tout ce que tu achètes ici arrive aussitôt dans tes pouvoirs, en jeu.</p></div></div>
                    <div class="boutique"><div>${liens}<table class="skins objets">${lignes.join('') || '<tr><td>Aucun article ne correspond.</td></tr>'}</table>${liens}</div>
                        <div><form action="/boutique/objets"><input name="recherche" maxlength="30" placeholder="Rechercher..." aria-label="Rechercher un pouvoir" value="${escapeHtml(recherche)}"></form>
                            <ul class="etoiles">${lien('/boutique/objets', 'Les packs', packs)}${[6, 4, 1, 2, 3, 5].map((id) => lien('/boutique/objets?genre=' + id, GENRES[id], id == genre)).join('')}</ul></div>
                    </div>${BAS_DE_PAGE}`)
            });
        });
        app.post('/boutique/objets', (req, res) => {
            const user = joueur(req);
            if (!user) return res.redirect('/connexion');
            const { id, pack, lots } = req.body;
            const resultat = pack ? acheterPack(user, String(pack)) : acheter(user, String(id), Number(lots));
            boutique.actualiser(user.ID);
            const genre = !pack && Object.hasOwn(CATALOGUE, String(id)) ? `genre=${CATALOGUE[id].genre}&page=${pageDe(id)}&` : '';
            res.redirect(`/boutique/objets?${genre}m=${resultat}${genre ? '#objet-' + Number(id) : ''}`);
        });
        const pageDe = (id) => 1 + Math.floor(Object.keys(CATALOGUE).filter((autre) => enVente(autre) && CATALOGUE[autre].genre == CATALOGUE[id].genre).indexOf(String(id)) / PAR_PAGE);
    }

    return { possede, offert, description, reste, utiliser, prendre, quitter, setupSite };
}

module.exports = setupPouvoirs;
