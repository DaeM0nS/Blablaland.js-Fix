/*
 * Pages du site : mise en page commune, accueil, jeu, boutique, compte.
 *
 * L'habillage est adapte de https://github.com/blablalandeu/site.
 * Les textes fixes (reglement, comment jouer, infos) sont dans le dossier pages.
 */
const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');
const profil = require('./profil.js');
const setupArtclub = require('./artclub.js');
const { preparerNews } = require('./admin.js');

const { escapeHtml } = profil;

const SKINS_PAR_PAGE = 10;
const SKIN_DEFAUT = 7;
const COULEUR_DEFAUT = '%01%01%59%2c%2c%3c%01%01%01%01';

// La table skins ne contient pas les categories : numero de skin -> numero de categorie
const categorieDuSkin = JSON.parse(fs.readFileSync(path.join(__dirname, 'categories.json')));
const imagesSkins = new Set(fs.readdirSync(path.join(__dirname, 'site-web/img/skins')).map((nom) => parseInt(nom)));

const pageFixe = (nom) => fs.readFileSync(path.join(__dirname, 'pages', nom + '.html'), 'utf8');

const erreursConnexion = {
    connexion: 'Identifiants incorrects.',
    essais: 'Trop d\'essais, attends 15 minutes.'
};

const erreursInscription = {
    vide: 'Remplis tous les champs.',
    pseudo_court: 'Ce pseudo est trop court (3 caractères minimum).',
    pseudo_long: 'Ce pseudo est trop long (10 caractères maximum).',
    mdp_court: 'Ce mot de passe est trop court (6 caractères minimum).',
    mdp_long: 'Ce mot de passe est trop long (200 caractères maximum).',
    pris: 'Ce pseudo est déjà pris par un joueur.',
    serveur: 'Erreur du serveur, réessaie plus tard.'
};

const messagesMotDePasse = {
    ok: 'Ton mot de passe a été changé.',
    actuel: 'Le mot de passe actuel est incorrect.',
    different: 'Les deux nouveaux mots de passe ne sont pas identiques.',
    court: 'Le nouveau mot de passe est trop court (6 caractères minimum).',
    long: 'Le nouveau mot de passe est trop long (200 caractères maximum).',
    essais: 'Trop d\'essais. Réessaie dans 15 minutes.',
    serveur: 'Erreur du serveur, réessaie plus tard.'
};

// ---- Outils

const nombre = (valeur) => Number(valeur || 0).toLocaleString('fr-FR');
const lire = (messages, code) => typeof code == 'string' && Object.hasOwn(messages, code) ? messages[code] : '';
// Pour comparer sans tenir compte des accents ni des majuscules
const simplifier = (texte) => String(texte ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const json = (valeur) => JSON.stringify(valeur).replace(/</g, '\\u003c');
const icone = (nom) => `<i class="ico ico-${nom}"></i>`;

// Les descriptions viennent de l'ancien site, avec ses balises
function description(texte) {
    if (!texte || texte == '<blank>') return '';
    return texte.replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]*>/g, '').trim()
        .replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function exportColor(couleurs) {
    return couleurs.map((n) => '%' + ((n + 1) & 255).toString(16).padStart(2, '0')).join('');
}

function couleurDe(user) {
    try {
        return exportColor(JSON.parse(user.skincolors));
    } catch {
        return COULEUR_DEFAUT;
    }
}

// Apercu anime d'un skin
function apercu(id, couleur) {
    const couleurs = /^(%[0-9a-f]{2})+$/i.test(couleur) ? couleur : COULEUR_DEFAUT;
    return `<iframe src="/apercu.html?SHOWBIG=1&amp;SKINID=${parseInt(id) || SKIN_DEFAUT}&amp;SKINCOLOR=${couleurs}" class="apercu" title="Skin" loading="lazy"></iframe>`;
}

function imageSkin(skin) {
    if (imagesSkins.has(skin.id)) return `<img src="/img/skins/${skin.id}.jpg" alt="${escapeHtml(skin.name)}" width="90" height="90">`;
    return apercu(skin.id, skin.color);
}

const bloc = (couleur, nomIcone, titre, contenu) => `
    <section class="bloc ${couleur}">
        <h2>${icone(nomIcone)} ${titre}</h2>
        <div class="bloc-contenu">${contenu}</div>
    </section>`;

const alerte = (type, texte) => texte ? `<div class="alerte ${type}">${texte}</div>` : '';
const tableau = (lignes) => '<table class="compte">' + lignes.map(([nom, valeur]) => `<tr><th>${nom}</th><td>${valeur}</td></tr>`).join('') + '</table>';
const BAS_DE_PAGE = '<div class="bas-de-page"></div>';

function dateFr(date) {
    const [annee, mois, jour] = String(date).split('-');
    return jour ? `${jour}/${mois}/${annee}` : escapeHtml(date);
}

function setupSite(app, { db, secretKey, clients, amis, jetons, boutique, addCasier, classements }) {
    profil.preparerTables(db);
    preparerNews(db);

    // Un autre site ne peut pas envoyer de formulaire a la place du joueur
    app.use(['/compte', '/admin', '/boutique', '/motdepasse'], (req, res, next) =>
        req.method == 'POST' && req.get('Sec-Fetch-Site') == 'cross-site' ? res.status(403).send('Requête refusée.') : next());

    const photo = (user) => `<img class="photo" src="${profil.urlEnvoi(user.avatar_image)}" alt="" width="90" height="90">`;
    const skinsDisponibles = () => db.prepare('SELECT id, name, color, comment, category, montant FROM skins WHERE disponible != 0 ORDER BY id DESC').all();
    const categorie = (skin) => skin.category || categorieDuSkin[skin.id] || 0;

    // Joueur connecte. Donnees lues en base : celles du jeton datent de la connexion
    function joueur(req) {
        let jeton;
        try {
            jeton = jwt.verify(req.cookies.user || '', secretKey);
        } catch {
            return null;
        }
        const user = db.prepare(`SELECT ID, login, pseudo, session, bbl, xp, grade, genre, pays, signature, avatar_image, skinid, skincolors,
            (SELECT name FROM skins WHERE id = users.skinid) AS skin,
            (SELECT COUNT(DISTINCT skinid) FROM skin WHERE login = users.login) AS skins
            FROM users WHERE ID = ?`).get(jeton.ID);
        // Une connexion plus recente ou un nouveau mot de passe ferme les anciennes sessions, comme dans le jeu
        if (!user || user.session !== jeton.session) return null;
        profil.completer(db, user);
        user.apercu = apercu(req.cookies.skinid || user.skinid, req.cookies.skincolor || couleurDe(user));
        return user;
    }

    // ---- Mise en page

    function entete(user) {
        if (!user) return `
            <div class="avatar"><img src="/img/avatarbbl.png" alt="" width="94" height="94"></div>
            <form class="connexion" method="post" action="/connexion">
                <input name="con_pseudo" placeholder="Login" aria-label="Login" maxlength="10" autocomplete="username" required>
                <input name="con_password" type="password" placeholder="Mot de passe" aria-label="Mot de passe" autocomplete="current-password" required>
                <button class="bouton rose">${icone('connexion')} Se connecter</button>
                <a href="/inscription">Pas encore inscrit ?</a>
            </form>`;
        const { enLigne, total, demandes } = amis.compter(user.ID);
        return `
            <a class="avatar" href="/infocompte">${user.avatar_image ? photo(user) : user.apercu}</a>
            <div class="connexion">
                <a class="pseudo" href="/infocompte">${escapeHtml(user.pseudo)}</a>
                <ul>
                    <li><img src="/img/picto_bbl.png" alt=""> <strong id="login-bbl">${nombre(user.bbl)}</strong> BBL</li>
                    <li><img src="/img/picto_xp.png" alt=""> <strong id="login-xp">${nombre(user.xp)}</strong> XP</li>
                    <li><a href="/skin">&nbsp;${icone('changer')}&nbsp; <strong>${nombre(user.skins)}</strong> skins</a></li>
                    <li><a href="/compte/amis">&nbsp;${icone('equipe')}&nbsp; <strong id="login-amis">${enLigne}/${total}</strong> amis${demandes ? ` <span class="demandes" title="Demandes d'ami reçues">${demandes}</span>` : ''}</a></li>
                </ul>
            </div>`;
    }

    function menu(user, actif) {
        const lien = (url, nomIcone, texte, classe = '') =>
            `<li class="${classe}"><a href="${url}"${actif == url ? ' class="actif" aria-current="page"' : ''}>${icone(nomIcone)} ${texte}</a></li>`;
        return '<nav><ul>'
            + lien('/', 'accueil', 'Accueil')
            + lien('/boutique', 'boutique', 'Boutique')
            + lien('/howplay', 'aide', 'Comment jouer')
            + lien('/artclub', 'couleur', 'ArtClub')
            + lien('/jeu', 'jeu', user ? 'Jouer' : 'Essayer', 'jouer')
            + lien('/rules', 'livre', 'Règlement')
            + lien('/info', 'equipe', 'Infos')
            + (user
                ? lien('/infocompte', 'joueur', 'Mon compte') + lien('/disconnect', 'sortie', 'Déconnexion')
                : lien('/inscription', 'inscription', 'Inscription') + lien('/connexion', 'connexion', 'Connexion'))
            + '</ul></nav>';
    }

    function colonneDroite() {
        const skins = skinsDisponibles();
        const skin = skins[Math.floor(Math.random() * skins.length)];
        const premiers = db.prepare('SELECT ID, pseudo, xp FROM users ORDER BY xp DESC, ID LIMIT 3').all();
        const lignes = premiers.map((user, i) => `<tr>
            <td><img src="/img/trophy_small_${i}.png" alt="${i + 1}"></td>
            <td><a href="/site/membres.php?p=${user.ID}">${escapeHtml(user.pseudo)}</a></td>
            <td>${nombre(user.xp)}</td></tr>`).join('');
        return '<aside>'
            + (skin ? bloc('rose', 'boutique', escapeHtml(skin.name), `<div class="centre">
                <a href="/boutique/${skin.id}">${imageSkin(skin)}</a><br>
                <a class="bouton rose" href="/boutique/${skin.id}">Je le veux !</a></div>`) : '')
            + bloc('violet', 'trophee', 'Classement XP', `<table class="classement">
                <thead><tr><th></th><th>Pseudo</th><th>XP</th></tr></thead><tbody>${lignes}</tbody></table>
                <p class="centre"><a href="/classements">Classements des jeux</a></p>`)
            + '</aside>';
    }

    // actif : adresse de l'onglet a surligner ; droite : false pour une page sur toute la largeur
    function envoyer(req, res, { titre, actif, contenu, droite = true, user = joueur(req) }) {
        const { total } = db.prepare('SELECT COUNT(*) AS total FROM users').get();
        const enLigne = clients().filter((client) => !client.isConsole).length;
        res.send(`<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=1030">
    <meta name="description" content="Blablaland est un jeu de tchat gratuit : délires avec tes potes dans un monde virtuel fun et coloré.">
    <title>${titre ? escapeHtml(titre) + ' - ' : ''}Blablaland</title>
    <link rel="icon" href="/img/favicon.ico">
    <link rel="stylesheet" href="/styles.css">
</head>
<body>
    <header>
        <div class="barre"><div class="largeur">
            <div>${user && user.grade >= profil.GRADE_MODERATION ? '<a href="/admin">Administration</a> | <a href="/console/" target="_blank">Console</a>' : 'Le tchat des Blablas'}</div>
            <div>${nombre(total)} joueurs | <span id="online">${nombre(enLigne)}</span> en ligne</div>
        </div></div>
        <div class="largeur">
            <div class="banniere">
                <a class="logo" href="/" aria-label="Accueil de Blablaland"></a>
                ${entete(user)}
            </div>
            ${menu(user, actif)}
        </div>
    </header>
    <main class="largeur${droite ? ' colonnes' : ''}">
        <div>${contenu}</div>
        ${droite ? colonneDroite() : ''}
    </main>
    <footer><div class="largeur">
        <img src="/img/logo.png" alt="Blablaland" width="230" height="43">
        <div>
            <p>Blablaland est un jeu créé par l'équipe de <strong>Niveau99</strong>.</p>
            <p>Serveur : Greg Vido, Feavy, Undi, Xcoder et DaeM0nS. Habillage : Blablaland.eu.</p>
            <a href="/">Accueil</a> | <a href="/jeu">Jouer</a> | <a href="/boutique">Boutique</a> | <a href="/info">Infos</a>
        </div>
    </div></footer>
</body>
</html>`);
    }

    // ---- Accueil

    const resume = (texte) => texte.length > 220 ? texte.slice(0, 220).replace(/\s+\S*$/, '') + '...' : texte;

    app.get('/', (req, res) => {
        // les anciens liens d'erreur de connexion menaient a l'accueil
        if (req.query.erreur) return res.redirect('/connexion?erreur=' + encodeURIComponent(req.query.erreur));
        const user = joueur(req);
        const news = db.prepare('SELECT id, titre, contenu, date_post, image, image_min FROM news WHERE publiee = 1 ORDER BY date_post DESC, id DESC LIMIT 5').all();
        const nouveaux = db.prepare('SELECT ID, pseudo FROM users ORDER BY ID DESC LIMIT 6').all();
        const skins = skinsDisponibles().filter((skin) => imagesSkins.has(skin.id)).slice(0, 6);

        const actus = news.map((item) => `<article>
                <img src="${profil.urlEnvoi(item.image_min) || '/img/logo-blablaland-small.jpg'}" alt="" width="50" height="50">
                <div>
                    <h3>${escapeHtml(item.titre)}</h3>
                    <p>${escapeHtml(resume(item.contenu))}</p>
                    <p><a href="/news/${item.id}">[Voir en entier]</a> Publiée le ${dateFr(item.date_post)}</p>
                </div>
            </article>`).join('') || '<p>Aucune news pour le moment.</p>';
        const creations = artclub.dernieres(4);
        const bannieres = news.filter((item) => profil.urlEnvoi(item.image)).map((item) =>
            `<a class="banniere-news" href="/news/${item.id}"><img src="${profil.urlEnvoi(item.image)}" alt="${escapeHtml(item.titre)}"></a>`).join('');
        const arrivees = nouveaux.map((membre) => `<li><img src="/img/star.png" alt=""> <a href="/site/membres.php?p=${membre.ID}">${escapeHtml(membre.pseudo)}</a></li>`).join('');

        const presentation = bloc('vert', 'aide', 'Qu\'est-ce que Blablaland ?', `<div class="presentation">
            <img src="/img/join.png" alt="Rejoins-nous" width="253" height="237">
            <div>
                <p><strong>Blablaland est un jeu de tchat gratuit !!</strong><br>
                <small>Jouable sans téléchargement, simplement depuis ton navigateur Internet.</small></p>
                <p>Pars à la découverte d'un monde surprenant et délirant !! Entre dans la peau de ton avatar, lance-toi dans l'aventure seul ou entre potes et parcours le monde pour te remplir les poches de blabillons. Blablaland est un univers sans limite, c'est comme une immense aire de tout et n'importe quoi. Une joyeuse pagaille !!</p>
                <p>Tu peux te poser dans un coin et discuter tranquillement avec tes amis, ou bien mettre ton JetPack et faire des courses de folie, poser des bombes ou faire des batailles de tomates !!</p>
                <a class="bouton vert" href="/inscription">Clique ici pour t'inscrire : une nouvelle vie t'attend !!</a>
            </div></div>`);

        envoyer(req, res, {
            user, actif: '/',
            contenu: bannieres + (user ? '' : presentation)
                + bloc('rose', 'livre', 'L\'actu du jeu Blablaland', `<div class="news">
                    <div>${actus}</div>
                    <div><h3>Les derniers arrivés</h3><ul class="etoiles">${arrivees}</ul></div></div>`)
                + (creations ? bloc('bleu', 'couleur', '<a href="/artclub">Blabla\'Art Club</a>', `<div class="creations">${creations}</div>`) : '')
                + bloc('violet', 'boutique', 'Les derniers skins', `<div class="vitrine">${skins.map((skin) =>
                    `<a href="/boutique/${skin.id}">${imageSkin(skin)}<span>${escapeHtml(skin.name)}</span></a>`).join('')}</div>${BAS_DE_PAGE}`)
        });
    });

    app.get('/news/:id', (req, res) => {
        const user = joueur(req);
        const item = db.prepare('SELECT * FROM news WHERE id = ?').get(Number(req.params.id) || 0);
        // l'equipe peut relire une news avant sa publication
        if (!item || (!item.publiee && !(user && user.grade >= profil.GRADE_MODERATION))) return res.redirect('/');
        envoyer(req, res, {
            user, titre: item.titre, actif: '/',
            contenu: bloc('rose', 'livre', escapeHtml(item.titre), `<div class="texte">
                ${profil.urlEnvoi(item.image) ? `<p><img class="image-news" src="${profil.urlEnvoi(item.image)}" alt=""></p>` : ''}
                <p>${escapeHtml(item.contenu).replace(/\r?\n|&#13;&#10;/g, '<br>')}</p>
                <p><small>Publiée le ${dateFr(item.date_post)}</small></p>
                <a href="/">Retour à l'accueil</a></div>`)
        });
    });

    // ---- Jeu

    // Fleche affichee sur l'ecran du jeu (controls.js), dessinee vers la droite puis tournee
    const fleche = (touche, angle) => `<span data-fleche="${touche}"><svg viewBox="0 0 24 24"><path transform="rotate(${angle} 12 12)" d="M8 4l10 8-10 8z"/></svg></span>`;

    app.get('/jeu', (req, res) => {
        const user = joueur(req);
        const params = {
            FBFROMAPP: 0, FBAPPID: '395450240451647', SESSION: user ? user.session : '0',
            DAILYMSG: 'Vous pouvez modifier votre skin ou visualiser tous ceux disponibles via l\'onglet \'Mon compte\' du site.',
            DAILYMSGSECU: 'Si tu partages les identifiants de ton adresse email avec quelqu\'un... il aura la possibilité de te voler ton compte Blablaland. Fais bien attention'
        };
        envoyer(req, res, {
            user, titre: 'Jouer', actif: '/jeu', droite: false,
            contenu: `
            <div id="jeu">
                <div id="chat">
                    <div id="DIV_TCHAT"></div>
                    <div id="fleches" hidden>
                        <div class="cote gauche">${fleche('ArrowLeft', 180)}${fleche('ArrowRight', 0)}</div>
                        <div class="cote droite">${fleche('ArrowUp', -90)}${fleche('ArrowDown', 90)}</div>
                    </div>
                    <button type="button" id="bouton-fleches" aria-label="Flèches de déplacement à l'écran" aria-pressed="false">
                        <svg viewBox="0 0 24 24"><path d="M12 1l4 5h-3v5h5V8l5 4-5 4v-3h-5v5h3l-4 5-4-5h3v-5H6v3l-5-4 5-4v3h5V6H8z"/></svg>
                    </button>
                </div>
                <div id="controls-help"></div>
                <div class="outils-jeu">
                    ${user ? `<a class="bouton violet" href="/skin" target="_blank">${icone('changer')} Changer de skin</a>` : ''}
                    <label class="bouton violet">${icone('couleur')} Choisir une couleur <input type="color" id="couleur-fond" value="#65c3ff"></label>
                    <button type="button" class="bouton bleu" id="mode-light">Mode light</button>
                </div>
            </div>
            <script src="/moteur/charger.js"></script>
            <script src="/jeu.js"></script>
            <script>
                lancerJeu({
                    element: document.getElementById('DIV_TCHAT'),
                    url: '/chat/chat.js?CACHE_VERSION=104',
                    params: ${json(params)},
                    background: '#A3DAFD'
                });
            </script>
            <script src="/controls.js"></script>`
        });
    });

    // ---- Connexion et inscription

    app.get('/connexion', (req, res) => {
        if (joueur(req)) return res.redirect('/');
        envoyer(req, res, {
            titre: 'Connexion', actif: '/connexion',
            contenu: alerte('erreur', lire(erreursConnexion, req.query.erreur))
                + bloc('rose', 'connexion', 'Connexion', `<div class="formulaire">
                <img src="/img/canvas.png" alt="">
                <form method="post" action="/connexion">
                    <h3>Bon retour parmi nous !</h3>
                    <label>${icone('joueur')} Login <input name="con_pseudo" placeholder="Saisis ton login" autocomplete="username" required autofocus></label>
                    <label>${icone('cle')} Mot de passe <input type="password" name="con_password" placeholder="Saisis ton mot de passe" autocomplete="current-password" required></label>
                    <button class="bouton rose">Se connecter</button>
                    <p><a href="/inscription">Pas encore de compte ? Inscris-toi !</a></p>
                </form></div>`)
        });
    });

    app.get('/inscription', (req, res) => {
        envoyer(req, res, {
            titre: 'Inscription', actif: '/inscription',
            contenu: alerte('erreur', lire(erreursInscription, req.query.erreur))
                + bloc('rose', 'inscription', 'Inscription', `<div class="formulaire">
                <img src="/img/canvas.png" alt="">
                <form method="post" action="/signup">
                    <h3>Bienvenue sur Blablaland</h3>
                    <p>Pars à l'aventure en solo ou avec tes amis. Discute, participe à des jeux en temps réel et laisse libre cours à ton imagination !</p>
                    <label>${icone('joueur')} Pseudo <input name="con_pseudo" placeholder="Choisis un pseudo" minlength="3" maxlength="10" autocomplete="username" required>
                        <small>3 à 10 caractères. Ce sera aussi ton login, pour te connecter.</small></label>
                    <label>${icone('cle')} Mot de passe <input type="password" name="con_password" placeholder="Choisis un mot de passe" minlength="6" maxlength="200" autocomplete="new-password" required>
                        <small>6 caractères minimum. Choisis-le compliqué, et ne le divulgue JAMAIS !</small></label>
                    <button class="bouton rose">S'inscrire</button>
                    <p>En t'inscrivant, tu acceptes le <a href="/rules">règlement</a>. Déjà un compte ? <a href="/connexion">Connecte-toi</a>.</p>
                </form></div>`)
        });
    });

    // ---- Boutique

    const possede = (user, id) => !!user && boutique.possedeSkin(user.login, id);
    const prix = (skin) => jetons.prix(skin.id) ? jetons.prix(skin.id).texte : skin.montant ? `${nombre(skin.montant)} BBL` : 'Gratuit';
    const messagesBoutique = {
        argent: 'Tu n\'as pas assez de Blabillons.',
        deja: 'Tu possèdes déjà cet article.',
        inconnu: 'Cet article n\'est pas en vente.'
    };
    const onglets = (actif) => `<div class="onglets">${[['/boutique', 'Les skins'], ['/boutique/objets', 'Les pouvoirs'], ['/boutique/smileys', 'Les smileys'], ['/boutique/loterie', 'La loterie'], ['/compte/jetons', 'Contre des jetons']].map(([url, texte]) =>
        `<a class="bouton ${url == actif ? 'rose' : 'violet'}" href="${url}">${texte}</a>`).join(' ')}</div>`;

    // Liens vers les pages d'une liste, avec ses filtres
    function pagination(page, pages, filtres, adresse) {
        const lien = (numero) => adresse + '?' + escapeHtml(new URLSearchParams({ ...filtres, page: numero }));
        const numeros = [...new Set([1, page - 2, page - 1, page, page + 1, page + 2, pages])].filter((n) => n >= 1 && n <= pages);
        return pages < 2 ? '' : `<div class="pagination">Pages : ${numeros.map((n, i) =>
            (i && n - numeros[i - 1] > 1 ? '... ' : '') + (n == page ? `<strong>${n}</strong>` : `<a href="${lien(n)}">${n}</a>`)).join(' ')}</div>`;
    }

    app.get('/boutique', (req, res) => {
        const user = joueur(req);
        const recherche = typeof req.query.recherche == 'string' ? req.query.recherche.trim().slice(0, 30) : '';
        const choix = parseInt(req.query.categorie) || 0;
        const tous = skinsDisponibles();
        const presentes = new Set(tous.map(categorie));
        const categories = db.prepare('SELECT id, category FROM category ORDER BY id').all().filter(({ id }) => presentes.has(id));
        const nomCategorie = Object.fromEntries(categories.map(({ id, category }) => [id, category]));

        const skins = tous.filter((skin) => (!choix || categorie(skin) == choix) && simplifier(skin.name).includes(simplifier(recherche)));
        const pages = Math.max(1, Math.ceil(skins.length / SKINS_PAR_PAGE));
        const page = Math.min(pages, Math.max(1, parseInt(req.query.page) || 1));
        const mesSkins = new Set(user ? db.prepare('SELECT skinid FROM skin WHERE login = ?').all(user.login).map((ligne) => ligne.skinid) : []);

        const liens = pagination(page, pages, { ...(choix && { categorie: choix }), ...(recherche && { recherche }) }, '/boutique');

        const lignes = skins.slice((page - 1) * SKINS_PAR_PAGE, page * SKINS_PAR_PAGE).map((skin) => `<tr>
            <td class="image">${imageSkin(skin)}</td>
            <td><a class="nom" href="/boutique/${skin.id}">${escapeHtml(skin.name)}</a>
                ${nomCategorie[categorie(skin)] ? `<p>Groupe : <a href="/boutique?categorie=${categorie(skin)}">${escapeHtml(nomCategorie[categorie(skin)])}</a></p>` : ''}
                <p>${description(skin.comment)}</p></td>
            <td class="action">${mesSkins.has(skin.id)
                ? '<img src="/img/ok.gif" alt=""><br>Tu as déjà ce skin'
                : `<strong class="prix">${prix(skin)}</strong><br>` + (user ? `<a class="bouton violet" href="/boutique/${skin.id}">Je prends !</a>`
                    : '<a class="attention" href="/connexion">Connecte-toi pour obtenir ce skin</a>')}
                <br><a href="/boutique/${skin.id}">Plus d'infos</a></td></tr>`).join('');

        const filtre = recherche || choix ? alerte('info', `${nombre(skins.length)} skin${skins.length > 1 ? 's' : ''}`
            + (choix ? ` dans <strong>${escapeHtml(nomCategorie[choix] || 'cette catégorie')}</strong>` : '')
            + (recherche ? ` pour <strong>« ${escapeHtml(recherche)} »</strong>` : '')
            + ' - <a href="/boutique">Voir tous les skins</a>') : '';

        envoyer(req, res, {
            user, titre: 'Boutique', actif: '/boutique',
            contenu: bloc('violet', 'boutique', 'Liste des skins', `
                <div class="tete-boutique">
                    <img src="/img/skins-header.jpg" alt="" width="258" height="148">
                    <div><h3>Boutique des skins</h3>${onglets('/boutique')}
                    <p>Découvre une multitude de skins pour le <strong>tchat</strong> ! Du plus romantique au plus guerrier, en passant par le plus mignon ou le plus impressionnant !! Chaque skin possède ses propres caractéristiques et pouvoirs magiques. Alors n'attends pas plus pour te faire plaisir et épater tes amis !</p></div>
                </div>
                <div class="boutique">
                    <div>${filtre}${liens}
                        <table class="skins">${lignes}</table>${liens}</div>
                    <div>
                        <form action="/boutique">
                            ${choix ? `<input type="hidden" name="categorie" value="${choix}">` : ''}
                            <input name="recherche" maxlength="30" placeholder="Rechercher..." aria-label="Rechercher un skin" value="${escapeHtml(recherche)}">
                        </form>
                        <ul class="etoiles">${categories.map(({ id, category }) =>
                            `<li><img src="/img/star.png" alt=""> <a href="/boutique?categorie=${id}"${id == choix ? ' class="actif"' : ''}>${escapeHtml(category)}</a></li>`).join('')}</ul>
                    </div>
                </div>${BAS_DE_PAGE}`)
        });
    });

    const skinDisponible = (id) => db.prepare('SELECT id, name, color, comment, montant FROM skins WHERE id = ? AND disponible != 0').get(Number(id) || 0);

    app.get('/boutique/smileys', (req, res) => {
        const user = joueur(req);
        const lignes = boutique.packsVendus.map((pack) => `<tr id="pack-${pack.id}">
            <td class="image"><img src="/img/packs/${pack.id}_preview.jpg" alt="" width="140" height="104"></td>
            <td><strong>${escapeHtml(pack.nom)}</strong><p>${escapeHtml(pack.description)}</p></td>
            <td class="action">${user && boutique.possedePack(user.ID, pack.id)
                ? '<img src="/img/ok.gif" alt=""><br>Tu as déjà ce pack'
                : `<strong class="prix">${nombre(pack.prix)} BBL</strong><br>` + (!user
                    ? '<a class="attention" href="/connexion">Connecte-toi pour obtenir ce pack</a>'
                    : user.bbl < pack.prix ? 'Tu n\'as pas assez de Blabillons'
                        : `<form method="post"><input type="hidden" name="id" value="${pack.id}"><button class="bouton violet">Je prends !</button></form>`)}</td></tr>`).join('');
        envoyer(req, res, {
            user, titre: 'Packs de smileys', actif: '/boutique',
            contenu: alerte('erreur', lire(messagesBoutique, req.query.erreur))
                + (req.query.ok ? alerte('succes', 'Le pack est à toi ! Il est déjà dans la fenêtre des smileys du jeu.') : '')
                + bloc('violet', 'boutique', 'Packs de smileys', `
                <div class="tete-boutique"><img src="/img/smileys-header.jpg" alt="" width="133" height="100">
                    <div><h3>Boutique des smileys</h3>${onglets('/boutique/smileys')}
                    <p>De nouvelles émotions à afficher au-dessus de ta tête. Un pack acheté est à toi pour toujours.</p></div></div>
                <table class="skins packs">${lignes}</table>${BAS_DE_PAGE}`)
        });
    });

    app.post('/boutique/smileys', (req, res) => {
        const user = joueur(req);
        if (!user) return res.redirect('/connexion');
        const resultat = boutique.acheterPack(user.ID, Number(req.body.id));
        boutique.actualiser(user.ID);
        res.redirect('/boutique/smileys?' + (resultat == 'pack' ? 'ok=1' : 'erreur=' + resultat));
    });

    app.get('/boutique/:id(\\d+)', (req, res) => {
        const skin = skinDisponible(req.params.id);
        if (!skin) return res.redirect('/boutique');
        const user = joueur(req);
        let action = `<form method="post"><button class="acheter"><img src="/img/btn-buy.png" alt="Obtenir ce skin" width="268" height="68"></button></form>`;
        if (!user) action = alerte('erreur', 'Tu dois être connecté(e) pour obtenir ce skin.<br><a href="/connexion">Se connecter</a> ou <a href="/inscription">s\'inscrire</a>');
        else if (possede(user, skin.id)) action = alerte('info', '<img src="/img/success.gif" alt=""><br><strong>Félicitations, tu possèdes ce skin !</strong><br><a href="/skin">Rends-toi sur ton compte pour le mettre !</a>');
        else if (jetons.prix(skin.id)) action = alerte('info', `Ce skin s'échange contre <strong>${jetons.prix(skin.id).texte}</strong>.<br><a href="/compte/jetons">Voir mes jetons</a>`);
        else if (user.bbl < skin.montant) action = alerte('info', `Il te manque ${nombre(skin.montant - user.bbl)} BBL pour obtenir ce skin.`);
        const offerts = boutique.cadeaux(skin.id);
        const pouvoirs = boutique.pouvoirsDuSkin(skin.id).map(([objet, quantite]) => `${quantite} ${escapeHtml(jetons.nomObjet(objet))}`);
        envoyer(req, res, {
            user, titre: skin.name, actif: '/boutique',
            contenu: alerte('erreur', lire(messagesBoutique, req.query.erreur)) + bloc('violet', 'boutique', escapeHtml(skin.name), `<div class="fiche">
                <div class="cadre-skin">${apercu(skin.id, skin.color)}</div>
                <div><h3>${escapeHtml(skin.name)}</h3>
                    <p>${description(skin.comment)}</p>
                    <p>Prix : <strong class="prix">${prix(skin)}</strong></p>
                    ${offerts.length ? `<p>Offert avec : <strong>${offerts.map(({ name }) => escapeHtml(name)).join(', ')}</strong></p>` : ''}
                    ${pouvoirs.length ? `<p>Pouvoirs offerts : <strong>${pouvoirs.join(', ')}</strong></p>` : ''}
                    ${action}
                    <p><a href="/boutique">Retour à la boutique</a></p></div></div>${BAS_DE_PAGE}`)
        });
    });

    app.post('/boutique/:id(\\d+)', (req, res) => {
        const user = joueur(req);
        if (!user) return res.redirect('/connexion');
        const skin = skinDisponible(req.params.id);
        if (!skin) return res.redirect('/boutique');
        if (jetons.prix(skin.id)) return res.redirect('/compte/jetons');
        const resultat = boutique.acheterSkin(user, skin);
        boutique.actualiser(user.ID);
        res.redirect('/boutique/' + skin.id + (resultat == 'argent' ? '?erreur=argent' : ''));
    });

    // ---- Compte

    function envoyerCompte(req, res, user, { titre, actif, contenu }) {
        const lien = (url, texte) => `<li><img src="/img/star.png" alt=""> <a href="${url}"${actif == url ? ' class="actif"' : ''}>${texte}</a></li>`;
        envoyer(req, res, {
            user, titre, actif: '/infocompte', droite: false,
            contenu: `<img class="decoration" src="/img/decoration.png" alt="">`
                + bloc('violet tete-compte', 'joueur', `Bienvenue sur la gestion de ton compte, ${escapeHtml(user.pseudo)}`, `<div class="resume">
                    <div class="cadre-skin">${user.avatar_image ? photo(user) : user.apercu}</div>
                    ${tableau([
                        ['Login', escapeHtml(user.login)],
                        ['Pseudo', escapeHtml(user.pseudo)],
                        ['Statut', escapeHtml(user.statut)],
                        ['Genre', user.genreNom]
                    ])}
                    ${tableau([
                        ['Mes Blabillons', nombre(user.bbl) + ' BBL'],
                        ['Mon XP', nombre(user.xp) + ' XP'],
                        ['Skin porté', escapeHtml(user.skin || 'n°' + user.skinid)],
                        ['Skins possédés', `${nombre(user.skins)} (<a href="/boutique">boutique</a>)`],
                        ...(user.gradeNom ? [['Grade', user.gradeNom]] : [])
                    ])}</div>`)
                + `<div class="colonnes-compte"><div>${contenu}</div>`
                + bloc('bleu', 'reglage', 'Modifier mon compte', `<ul class="etoiles">
                    ${lien('/skin', 'Le changement de skin')}${lien('/infocompte', 'Les informations et le mot de passe')}
                    ${lien('/compte/avatar', 'L\'avatar')}${lien('/compte/signature', 'La signature')}
                    ${lien('/compte/statut', 'Le statut')}${lien('/compte/tags', 'Les tags')}
                    ${lien('/compte/amis', 'Mes amis')}${lien('/compte/jetons', 'Mes jetons')}
                    ${lien('/compte/artclub', 'Mes créations ArtClub')}
                    <li><img src="/img/star.png" alt=""> <a href="/site/membres.php?p=${user.ID}">Mon profil public</a></li></ul>`)
                + '</div>'
        });
    }

    const formulaireInfos = (user) => `<form class="reglages" action="/compte/infos" method="post">
        <label>Pseudo <input name="pseudo" value="${escapeHtml(user.pseudo)}" maxlength="10" required>
            <small>3 à 10 caractères, lettres et chiffres, sans caractères spéciaux sauf « - » et « _ ». Il est visible en jeu à ta prochaine entrée.</small></label>
        <label>Genre <select name="genre">${profil.GENRES.map(([nom], i) => `<option value="${i}"${i == user.genre ? ' selected' : ''}>${nom}</option>`).join('')}</select></label>
        <label>Pays <select name="pays"><option value="">Non précisé</option>${Object.entries(profil.PAYS).map(([code, nom]) =>
            `<option value="${code}"${code == user.pays ? ' selected' : ''}>${escapeHtml(nom)}</option>`).join('')}</select></label>
        <label>Site web <input name="site_web" value="${escapeHtml(user.siteWeb)}" maxlength="200" placeholder="https://"></label>
        <button class="bouton bleu">Enregistrer</button></form>`;

    app.get('/infocompte', (req, res) => {
        const user = joueur(req);
        if (!user) return res.redirect('/connexion');
        const message = lire(messagesMotDePasse, req.query.mdp);
        envoyerCompte(req, res, user, {
            titre: 'Mon compte', actif: '/infocompte',
            contenu: alerte(req.query.mdp == 'ok' ? 'succes' : 'erreur', message) + profil.lireMessage(req.query.m)
                + bloc('bleu', 'joueur', 'Changer mes informations', formulaireInfos(user))
                + bloc('bleu', 'connexion', 'Changer de login', `<form class="mot-de-passe" action="/compte/login" method="post">
                    <p>Ton login est <strong>${escapeHtml(user.login)}</strong>. C'est lui qui te sert à te connecter, il n'est pas visible par les autres joueurs.</p>
                    ${user.xp < profil.XP_LOGIN ? `<p>Il te faut ${nombre(profil.XP_LOGIN)} XP pour pouvoir le changer. Tu en as ${nombre(user.xp)}.</p>` : `
                    <label>Nouveau login <input name="login" minlength="3" maxlength="10" pattern="[A-Za-z0-9_\\-]{3,10}" autocomplete="off" required>
                        <small>3 à 10 caractères, lettres et chiffres, sans caractères spéciaux sauf « - » et « _ ».</small></label>
                    <label>Mot de passe actuel <input type="password" name="actuel" maxlength="200" autocomplete="current-password" required></label>
                    <button class="bouton bleu">Enregistrer</button>`}</form>`)
                + bloc('bleu', 'cle', 'Changer de mot de passe', `<form class="mot-de-passe" action="/motdepasse" method="post">
                    <label>Ancien mot de passe <input type="password" name="actuel" maxlength="200" autocomplete="current-password" required></label>
                    <label>Nouveau mot de passe <input type="password" name="nouveau" minlength="6" maxlength="200" autocomplete="new-password" required>
                        <small>Utilise un mot de passe sécurisé et unique !</small></label>
                    <label>Retape le nouveau mot de passe <input type="password" name="confirmation" minlength="6" maxlength="200" autocomplete="new-password" required></label>
                    <button class="bouton bleu">Enregistrer</button></form>`)
        });
    });

    app.get('/skin', (req, res) => {
        const user = joueur(req);
        const contenu = bloc('bleu', 'changer', 'Changer de skin', `<div id="profil"></div>
            <script src="/moteur/charger.js"></script>
            <script>
                lancerJeu({ element: document.getElementById('profil'), url: '/data/profil.js?v=2', params: ${json({ SESSION: user ? user.session : '0', USERID: '81' })}, background: '#222' });
            </script>`);
        if (user) return envoyerCompte(req, res, user, { titre: 'Changer de skin', actif: '/skin', contenu });
        envoyer(req, res, { user, titre: 'Changer de skin', contenu });
    });

    // Profil public, ouvert aussi depuis le jeu et la console
    app.get('/site/membres.php', (req, res) => {
        const membre = db.prepare(`SELECT ID, pseudo, xp, grade, genre, pays, signature, avatar_image, skinid, skincolors, online_chat, (SELECT name FROM skins WHERE id = users.skinid) AS skin
            FROM users WHERE ID = ?`).get(Number(req.query.p) || 0);
        if (!membre) return res.status(404).send('Ce joueur n\'existe pas.');
        const user = joueur(req);
        const { place } = db.prepare('SELECT COUNT(*) + 1 AS place FROM users WHERE xp > ?').get(membre.xp);
        profil.completer(db, membre);
        const partie = (titre, contenu) => `<fieldset class="partie"><legend>${titre}</legend>${contenu}</fieldset>`;
        const moderer = (action, texte) => `<form method="post" action="/admin/moderer" onsubmit="return confirm('Supprimer définitivement ?')">
            <input type="hidden" name="uid" value="${membre.ID}"><input type="hidden" name="action" value="${action}"><button class="bouton rouge">${texte}</button></form>`;
        const moderation = [
            membre.avatar_image && moderer('avatar', 'Supprimer son avatar'),
            membre.signature && moderer('signature', 'Supprimer la signature'),
            membre.tags.length && moderer('tags', 'Supprimer les tags'),
            membre.siteWeb && moderer('site', 'Supprimer le lien du site')
        ].filter(Boolean).join(' ');

        envoyer(req, res, {
            user, titre: membre.pseudo,
            contenu: profil.lireMessage(req.query.m) + bloc('violet', 'joueur', `Profil public de ${escapeHtml(membre.pseudo)}`, `<div class="fiche">
                <div class="identite">
                    ${membre.avatar_image ? photo(membre) : ''}
                    <div class="cadre-skin">${apercu(membre.skinid, couleurDe(membre))}</div>
                    <strong>${escapeHtml(membre.gradeNom || membre.statut)}</strong><br>
                    ${membre.online_chat ? '<img src="/img/online.gif" alt=""> En ligne' : '<img src="/img/offline.gif" alt=""> Hors ligne'}
                </div>
                <div><h3>${profil.drapeau(membre.pays)} ${escapeHtml(membre.pseudo)} ${user && user.ID == membre.ID ? '<a class="petit" href="/infocompte">[Modifier mon compte]</a>' : ''}</h3>
                ${partie('Signature', !membre.signature ? 'Aucune signature.'
                    : user ? `<div class="signature">${profil.bbcode(membre.signature)}</div>`
                        : 'Tu dois être identifié pour voir les signatures. <a href="/connexion">S\'identifier</a> ou <a href="/inscription">s\'inscrire</a>')}
                ${partie('Infos', tableau([
                    ['Statut', escapeHtml(membre.statut)],
                    ['Genre', `<img src="/img/${membre.genreImage}" alt=""> ${membre.genreNom}`],
                    ...(membre.paysNom ? [['Pays', escapeHtml(membre.paysNom)]] : []),
                    ['Expérience', `${nombre(membre.xp)} XP (${place}${place == 1 ? 'er' : 'ème'} du classement)`],
                    ['Skin porté', escapeHtml(membre.skin || 'n°' + membre.skinid)],
                    ...(artclub.points(membre.ID) ? [['Points ArtClub', `<a href="/artclub">${nombre(artclub.points(membre.ID))}</a>`]] : []),
                    ...(membre.siteWeb ? [['Site web', `<a href="${escapeHtml(membre.siteWeb)}" target="_blank" rel="noopener nofollow ugc">${escapeHtml(membre.siteWeb)}</a>`]] : [])
                ]))}
                ${partie('Tags', membre.tags.map((tag) => `<span class="tag" style="background:${tag.couleur}">${escapeHtml(tag.nom)}</span>`).join(' ') || 'Aucun tag.')}
                ${moderation && profil.peutModerer(user, membre) ? partie('Modération', `<div class="admin">${moderation}</div>`) : ''}
                ${user && user.ID != membre.ID ? partie('Amis', amis.surProfil(user, membre, req.query.ami)) : ''}
                </div></div>${BAS_DE_PAGE}`)
        });
    });

    // anciennes adresses du site, ouvertes par les boutons du jeu
    app.get('/site/:page', (req, res) => {
        const page = req.params.page;
        if (page == 'inscription.php') return res.redirect('/inscription');
        if (page == 'mon_compte.php' || page == 'blabillons.php') return res.redirect('/infocompte');
        if (page == 'shop_objet.php') return res.redirect(boutique.LOTERIE[req.query.giveme] || req.query.giveme == 239 ? '/boutique/loterie#billet-' + Number(req.query.giveme) : '/boutique/objets');
        if (page.startsWith('shop_')) return res.redirect('/boutique');
        if (page == 'jeu_donjon.php' || page == 'jeu_monstres_nuit.php') return res.redirect('/classements');
        if (page.startsWith('jeu_')) return res.redirect('/howplay');
        if (page == 'invite_tes_amis.php') return res.redirect('/compte/amis');
        // news... : ces pages n'existent plus
        res.redirect('/info');
    });
    app.get('/chat/bbl_chat.php', (req, res) => res.redirect('/jeu'));

    // ---- Classements des jeux

    app.get('/classements', (req, res) => {
        const table = (titres, lignes) => lignes.length ? `<table class="classement">
            <thead><tr><th></th>${titres.map((titre) => `<th>${titre}</th>`).join('')}</tr></thead>
            <tbody>${lignes.map((cases, i) => `<tr><td>${i + 1}</td>${cases.map((valeur) => `<td>${valeur}</td>`).join('')}</tr>`).join('')}</tbody></table>`
            : '<p>Personne pour l\'instant : la première place est à prendre !</p>';
        const membre = ({ ID, pseudo }) => `<a href="/site/membres.php?p=${ID}">${escapeHtml(pseudo)}</a>`;
        const nuit = classements.nuit.classement();
        envoyer(req, res, {
            titre: 'Classements', contenu: bloc('rose', 'trophee', 'Donjon', table(['Pseudo', 'Record', 'Boss battus', 'Parties'],
                classements.donjon.classement().map((ligne) => [membre(ligne), `Salle ${nombre(ligne.record)}`, nombre(ligne.boss), nombre(ligne.parties)])))
                + bloc('bleu', 'trophee', 'Tournament Fury', table(['Pseudo', 'Score', 'Frags', 'Morts'],
                    classements.fury.classement().map((ligne) => [membre(ligne), nombre(ligne.score), nombre(ligne.frags), nombre(ligne.morts)])))
                + bloc('violet', 'trophee', 'Créatures de la nuit', `<p>Points des équipes sur les 30 derniers jours : ${nuit.equipes.map(({ nom, points }) => `${nom} <strong>${nombre(points)}</strong>`).join(', ')}.</p>`
                    + table(['Pseudo', 'Équipe', 'Points'], nuit.joueurs.map((ligne) => [membre(ligne), ligne.equipe, nombre(ligne.points)])))
                + BAS_DE_PAGE
        });
    });

    // ---- Textes fixes

    app.get('/howplay', (req, res) => envoyer(req, res, {
        titre: 'Comment jouer', actif: '/howplay', contenu: bloc('vert', 'aide', 'Comment jouer', `<div class="texte">${pageFixe('howplay')}</div>${BAS_DE_PAGE}`)
    }));
    app.get('/rules', (req, res) => envoyer(req, res, {
        titre: 'Règlement', actif: '/rules', contenu: bloc('rose', 'livre', 'Règlement', `<div class="texte">${pageFixe('rules')}</div>${BAS_DE_PAGE}`)
    }));
    app.get('/info', (req, res) => envoyer(req, res, {
        titre: 'Infos', actif: '/info', contenu: bloc('violet', 'equipe', 'Infos', `<div class="avec-gandalf"><img src="/img/gandalf.png" alt="" width="150" height="190"><div class="texte">${pageFixe('info')}</div></div>${BAS_DE_PAGE}`)
    }));

    const site = { joueur, envoyer, envoyerCompte, bloc, icone, nombre, dateFr, imageSkin, onglets, pagination, BAS_DE_PAGE };
    const artclub = setupArtclub(app, { db, site, addCasier });
    return site;
}

module.exports = setupSite;
